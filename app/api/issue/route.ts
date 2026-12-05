import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Issue from "@/models/issue";
import User from "@/models/user";
import mongoose from "mongoose";
import { getAuthenticatedUser } from "@/lib/auth";
import { ensureDemoIssuesSeeded } from "@/lib/demoIssues";

function generateReferenceId() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = Date.now().toString().slice(-2);
  return `CR-PTN-${stamp}${rand}`;
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const {
      title,
      description,
      createdBy,
      imageUrls,
      location,
      category,
      priority,
    } = body;

    if (!title || !description || !location) {
      return NextResponse.json(
        { message: "Missing required fields: title, description, or location" },
        { status: 400 }
      );
    }

    if (
      !location.coordinates ||
      !Array.isArray(location.coordinates) ||
      location.coordinates.length !== 2
    ) {
      return NextResponse.json(
        { message: "Invalid coordinates format" },
        { status: 400 }
      );
    }

    let createdById = null;
    let createdByType: "user" | "anonymous" | "guest" = "anonymous";
    let createdByName = "Anonymous";

    if (createdBy && createdBy !== "Anonymous") {
      if (mongoose.Types.ObjectId.isValid(createdBy)) {
        const user = await User.findById(createdBy);
        if (user) {
          createdById = createdBy;
          createdByType = "user";
          createdByName = user.name || user.email || "Authenticated Citizen";
        }
      } else if (typeof createdBy === "string") {
        createdByType = "guest";
        createdByName = createdBy;
      }
    }

    const validPriorities = ["low", "medium", "high", "urgent"];
    const safePriority =
      typeof priority === "string" && validPriorities.includes(priority.toLowerCase())
        ? priority.toLowerCase()
        : "medium";

    const issueData: any = {
      referenceId: generateReferenceId(),
      title: String(title).trim(),
      description: String(description).trim(),
      category: category ? String(category).trim() : "Public Infrastructure",
      priority: safePriority,
      status: "open",
      createdById,
      createdByType,
      createdByName,
      isDemo: false,
      statusHistory: [
        {
          status: "open",
          note: "Complaint submitted and assigned tracking ID.",
          updatedAt: new Date(),
        },
      ],
      location: {
        type: "Point",
        coordinates: location.coordinates,
        address: location.address || "Patna, Bihar",
      },
    };

    if (Array.isArray(imageUrls) && imageUrls.length > 0) {
      issueData.images = imageUrls;
    }

    const issue = await Issue.create(issueData);

    return NextResponse.json(issue, { status: 201 });
  } catch (error) {
    console.error("Error creating issue:", error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await connectDB();
    await ensureDemoIssuesSeeded();
    const issues = await Issue.find().sort({ createdAt: -1 });
    return NextResponse.json({ issues }, { status: 200 });
  } catch (error) {
    console.error("Error fetching issues:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();
    const authUser = await getAuthenticatedUser(req);

    if (!authUser) {
      return NextResponse.json(
        { message: "Authentication required to update issue status" },
        { status: 401 }
      );
    }

    const isApprovedAuthority =
      authUser.role === "authority" && authUser.authorityVerified === "approved";
    if (!isApprovedAuthority && authUser.role !== "admin") {
      return NextResponse.json(
        {
          message:
            "Unauthorized: Only verified authority users can update issue status",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { id, status, note } = body;

    if (!id || !status) {
      return NextResponse.json(
        { message: "Missing required fields: id or status" },
        { status: 400 }
      );
    }

    const normalizedStatus = String(status).toLowerCase().replace("_", "-");
    const validStatuses = ["open", "in-progress", "resolved", "closed"];
    if (!validStatuses.includes(normalizedStatus)) {
      return NextResponse.json(
        { message: "Invalid status value" },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid issue ID" }, { status: 400 });
    }

    const statusNotes: Record<string, string> = {
      open: "Issue reopened for review.",
      "in-progress": "Authority team started working on resolution.",
      resolved: "Issue marked as resolved by local authority.",
      closed: "Complaint verified and closed.",
    };

    const updatedIssue = await Issue.findByIdAndUpdate(
      id,
      {
        status: normalizedStatus,
        updatedAt: new Date(),
        $push: {
          statusHistory: {
            status: normalizedStatus,
            note: note || statusNotes[normalizedStatus] || "Status updated",
            updatedAt: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!updatedIssue) {
      return NextResponse.json({ message: "Issue not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Issue status updated successfully",
        issue: updatedIssue,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating issue status:", error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
