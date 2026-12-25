import connectDB from "../../../lib/mongodb";
import Vehicle from "@/app/model/Vehicle";


export async function GET() {
  try {
    await connectDB();
    const vehicles = await Vehicle.find().sort({ createdAt: -1 }).lean();
    return Response.json(vehicles);
  } catch (error) {
    console.error(error);
    return Response.json({ message: "Could not load vehicles" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const vehicle = await Vehicle.create(await request.json());
    return Response.json(vehicle, { status: 201 });
  } catch (error) {
    if (error.code === 11000)
      return Response.json({ message: "Vehicle already exists" }, { status: 409 });
    if (error.name === "ValidationError")
      return Response.json({ message: error.message }, { status: 400 });
    console.error(error);
    return Response.json({ message: "Could not save vehicle" }, { status: 500 });
  }
}