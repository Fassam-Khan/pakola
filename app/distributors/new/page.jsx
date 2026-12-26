"use client";

import { useState } from "react";
import { Alert, Box, Button, Paper, TextField, Typography } from "@mui/material";
import axios from "axios";
import { toast } from "react-toastify";

const EMPTY = { partyName: "", contactPerson: "", phone: "", area: "", address: "" };

const FIELDS = [
    { name: "partyName", label: "Party name", hint: "e.g. Al Murtaza, Khurram Cold, Mohsin Cold" },
    { name: "contactPerson", label: "Contact person (optional)" },
    { name: "phone", label: "Phone (optional)", hint: "03001234567" },
    { name: "area", label: "Area (optional)" },
    { name: "address", label: "Address (optional)" },
    { name: "partyCode", label: "Party Code" },

];

export default function AddDistributorPage() {
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [distributorData, setDistributorData] = useState(null);

    const handleChange = ({ target: { name, value } }) => {
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
        setDistributorData(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const data = Object.fromEntries(
            Object.entries(form).map(([key, value]) => [key, value.trim()])
        );

        const found = {};
        if (!data.partyName) found.partyName = "Party name is required";
        if (data.phone && !/^03\d{9}$/.test(data.phone))
            found.phone = "Enter 11 digits starting with 03";
        setErrors(found);
        if (Object.keys(found).length) return;

        setDistributorData(data);
        // send this "data" object to your MongoDB API
        console.log(data)

        try {
            const res = await axios.post("/api/distributors", data)
            if (res.status == 201) {
                toast.success("Added Successfully")
                setForm(EMPTY);

            }

        } catch (error) {
            console.log(error.message)
            toast.error(error.message)

        }
    };

    return (
        <Paper variant="outlined" sx={{ maxWidth: 800, p: { xs: 2, sm: 4 }, borderRadius: 3 }}>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 700, mb: 3 }}>
                Add distributor
            </Typography>

            <Box component="form" noValidate onSubmit={handleSubmit}>
                <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
                    {FIELDS.map(({ name, label, hint }) => (
                        <TextField
                            key={name}
                            name={name}
                            label={label}
                            value={form[name]}
                            onChange={handleChange}
                            error={Boolean(errors[name])}
                            helperText={errors[name] || hint || " "}
                        />
                    ))}
                </Box>

                <Button type="submit" variant="contained" sx={{ mt: 2, bgcolor: "#00603A", "&:hover": { bgcolor: "#08351F" } }}>
                    Add distributor
                </Button>
            </Box>

            {distributorData && (
                <Alert severity="success" sx={{ mt: 3 }}>
                    {distributorData.partyName} added to state. It is not saved to the database yet.
                </Alert>
            )}
        </Paper>
    );
}