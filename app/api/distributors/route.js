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