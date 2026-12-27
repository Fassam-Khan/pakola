import connectDB from "@/lib/mongodb";
import Distributor from "@/app/model/Distributor";
import Vehicle from "@/app/model/Vehicle";
import Product from "@/app/model/Product";
import GatePass from "@/app/model/GatePass";
// next number, only for showing on the form
export async function GET() {
  try {
    await connectDB();
    const last = await GatePass.findOne().sort({ gatePassNo: -1 }).lean();
    return Response.json({ nextNo: last ? last.gatePassNo + 1 : 1001 });
  } catch (error) {
    console.error(error);
    return Response.json({ message: "Could not load number" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    await connectDB();

    const party = await Distributor.findById(body.distributorId);
    const vehicle = await Vehicle.findById(body.vehicleId);
    if (!party || !vehicle)
      return Response.json({ message: "Party or vehicle not found" }, { status: 400 });

    const items = [];
    for (const row of body.items || []) {
      const p = await Product.findById(row.productId);
      const cases = Number(row.cases);
      if (!p || !Number.isInteger(cases) || cases < 1)
        return Response.json({ message: "Check products and quantity" }, { status: 400 });
      items.push({
        productCode: p.productCode,
        productName: p.productName,
        size: p.size,
        bottlesPerCase: p.bottlesPerCase,
        cases,
        totalBottles: cases * p.bottlesPerCase,
      });
    }

    const pass = await GatePass.create({
      partyCode: party.partyCode,
      partyName: party.partyName,
      vehicleNumber: vehicle.vehicleNumber,
      driverName: body.driverName,
      preparedBy: body.preparedBy,
      remarks: body.remarks,
      items,
    });
    return Response.json(pass, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ message: error.message }, { status: 400 });
  }
}