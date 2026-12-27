import Distributor from "@/app/model/Distributor";
import connectDB from "@/lib/mongodb";

export async function POST(request) {
  try {
    await connectDB();
    const { partyName, contactPerson, phone, area, address, partyCode } = await request.json();
    const party = await Distributor.create({ partyName, contactPerson, phone, area, address , partyCode});
    console.log(party)
    return Response.json(party, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ message: "Could not save party" }, { status: 400 });
  }
}

export async function GET() {
  try {
    await connectDB();
    const parties = await Distributor.find().sort({ createdAt: -1 }).lean();
    return Response.json(parties);
  } catch (error) {
    console.error(error);
    return Response.json({ message: "Could not load distributors" }, { status: 500 });
  }
}