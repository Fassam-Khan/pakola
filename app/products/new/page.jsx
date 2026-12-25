"use client";

import { useState } from "react";
import { Alert, Box, Button, MenuItem, Paper, TextField, Typography } from "@mui/material";
import axios from "axios";
import { toast } from "react-toastify";

// pack = bottles in one case; "" means the user types it
const SIZES = [
    { label: "250 ml", pack: 12 },
    { label: "300 ml", pack: 12 },
    { label: "345 ml", pack: 12 },
    { label: "500 ml", pack: 12 },
    { label: "1.5 litre", pack: 6 },
    { label: "2250 ml", pack: 4 },
    { label: "5 litre", pack: "" },
];
const EMPTY = { productName: "", size: "", bottlesPerCase: "", cases: "", productCode: "" };

const isCount = (value) => /^[1-9]\d*$/.test(value);

export default function AddProductPage() {
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [productData, setProductData] = useState(null);
    const [Loading, setLoading] = useState(false)

    const fixedPack = SIZES.find((s) => s.label === form.size)?.pack;
    const totalBottles = Number(form.cases) * Number(form.bottlesPerCase) || 0;

    const handleChange = ({ target: { name, value: input } }) => {
        const value = name === "productCode" ? input.replace(/\D/g, "").slice(0, 3) : input;

        setForm((prev) => ({
            ...prev,
            [name]: value,
            ...(name === "size" && {
                bottlesPerCase: String(SIZES.find((s) => s.label === value).pack),
            }),
        }));
        setErrors((prev) => ({ ...prev, [name]: "", ...(name === "size" && { bottlesPerCase: "" }) }));
        setProductData(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const found = {};
        if (!form.productName.trim()) found.productName = "Product name is required";
        if (!form.size) found.size = "Select a bottle size";
        if (!isCount(form.bottlesPerCase)) found.bottlesPerCase = "Enter a whole number above 0";
        if (!isCount(form.cases)) found.cases = "Enter a whole number above 0";
        if (!form.productCode.trim()) found.productCode = "Product Code is required";

        setErrors(found);
        if (Object.keys(found).length) {
            setLoading(false)
            return
        };
        const data = {
            productCode: form.productCode,
            productName: form.productName.trim(),
            size: form.size,
            bottlesPerCase: Number(form.bottlesPerCase),
            cases: Number(form.cases),
            totalBottles,
        };
        setProductData(data);
        try {
            setLoading(true)
            const product = await axios.post("/api/product", data)
            if (product.status == 201) {
                setForm(EMPTY);
                return toast.success("Product Added Successfully")
            }

        } catch (error) {
            console.log(error.message)
            if (error.message == "Request failed with status code 409") {
                return toast.error("Product Already Exists")
            }
        }finally{
            setLoading(false)
        }
    };

    const field = (name, label, props = {}) => (
        <TextField
            name={name}
            label={label}
            value={form[name]}
            onChange={handleChange}
            error={Boolean(errors[name])}
            helperText={errors[name] || " "}
            {...props}
        />
    );

    return (
        <>
        

            <Paper className="mt-6" variant="outlined" sx={{ maxWidth: 800, p: { xs: 2, sm: 4 }, borderRadius: 3 }}>
                <Typography variant="h5" component="h1" sx={{ fontWeight: 700, mb: 3 }}>
                    Add product
                </Typography>

                <Box component="form" noValidate onSubmit={handleSubmit}>
                    <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
                        {field("productName", "Product name")}
                        {field("size", "Bottle size", {
                            select: true,
                            children: SIZES.map((s) => (
                                <MenuItem key={s.label} value={s.label}>{s.label}</MenuItem>
                            )),
                        })}
                        {field("bottlesPerCase", "Bottles per case", {
                            type: "number",
                            disabled: Boolean(fixedPack),
                        })}
                        {field("cases", "Number of cases", { type: "number" })}
                        {field("productCode", "Product Code")}

                    </Box>

                    <Typography sx={{ mb: 2, fontWeight: 600 }}>Total bottles: {totalBottles}</Typography>

                    <Button type="submit" variant="contained" sx={{ bgcolor: "#00603A", "&:hover": { bgcolor: "#08351F" } }}>
                        {Loading ? "Loading": "Add product"}
                    </Button>
                </Box>


            </Paper>
        </>
    );
}