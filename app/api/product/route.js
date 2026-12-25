import connectDB from "@/lib/mongodb";
import Product from "@/app/model/Product";

// GET /api/products : list all products, newest first
export async function GET() {
    try {
        await connectDB();
        const products = await Product.find().sort({ createdAt: -1 }).lean();
        return Response.json(products);
    } catch (error) {
        console.error(error);
        return Response.json({ message: "Could not load products" }, { status: 500 });
    }
}

// POST /api/products : save a new product
export async function POST(request) {
    try {
        const body = await request.json();
        await connectDB();
        const product = await Product.create({
            productCode: body.productCode,
            productName: body.productName,
            size: body.size,
            bottlesPerCase: body.bottlesPerCase,
            cases: body.cases,
        });
        return Response.json(product, { status: 201 });
    } catch (error) {
        if (error.code === 11000)
            return Response.json({ message: "Product code already exists" }, { status: 409 });
        if (error.name === "ValidationError" || error.name === "SyntaxError")
            return Response.json({ message: error.message }, { status: 400 });
        console.error(error);
        return Response.json({ message: "Could not save product" }, { status: 500 });
    }
}