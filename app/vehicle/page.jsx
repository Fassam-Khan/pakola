"use client";

import { useState } from "react";
import { Alert, Box, Button, MenuItem, Paper, TextField, Typography } from "@mui/material";
import axios from "axios";
import { ToastContainer } from "react-toastify/unstyled";
import { toast } from "react-toastify";

const EMPTY = {
    vehicleNumber: "",
    vehicleType: "",
    model: "",
    driverName: "",
    driverCnic: "",
    driverPhone: "",
    company: "",
    remarks: "",
};

const FIELDS = [
    { name: "vehicleNumber", label: "Vehicle number", hint: "e.g. ABC-1234" },
    { name: "vehicleType", label: "Vehicle type (optional)", options: ["Truck", "Pickup", "Van", "Car", "Motorcycle"] },
    { name: "model", label: "Make and model (optional)", hint: "e.g. Suzuki Ravi" },
    { name: "driverName", label: "Driver name" },
    { name: "driverCnic", label: "Driver CNIC (optional)", hint: "42101-1234567-1" },
    { name: "driverPhone", label: "Driver phone (optional)", hint: "03001234567" },
    { name: "company", label: "Transporter company (optional)" },
    { name: "remarks", label: "Remarks (optional)" },
];

const validate = (v) => {
    const e = {};
    FIELDS.forEach(({ name, label }) => {
        if (["vehicleNumber"].includes(name) && !v[name].trim()) e[name] = `${label} is required`;
    });
    if (v.vehicleNumber.trim() && !/^[A-Z]{1,4}[- ]?\d{1,4}$/i.test(v.vehicleNumber.trim()))
        e.vehicleNumber = "Enter a valid number, e.g. ABC-1234";
    if (v.driverName.trim() && !/^[A-Za-z .]{3,}$/.test(v.driverName.trim()))
        e.driverName = "Use at least 3 letters";
    if (v.driverCnic && !/^\d{5}-\d{7}-\d$/.test(v.driverCnic))
        e.driverCnic = "Use the format 42101-1234567-1";
    if (v.driverPhone && !/^03\d{9}$/.test(v.driverPhone))
        e.driverPhone = "Enter 11 digits starting with 03";
    return e;
};

export default function AddVehiclePage() {
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [vehicleData, setVehicleData] = useState(null);
    const [Loading, setLoading] = useState(false)

    const handleChange = ({ target: { name, value } }) => {
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
        setVehicleData(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true)
        const found = validate(form);
        setErrors(found);
        if (Object.keys(found).length) {
            setLoading(false)
            return
        };

        const data = Object.fromEntries(
            Object.entries(form).map(([key, value]) => [key, value.trim()])
        );
        data.vehicleNumber = data.vehicleNumber.toUpperCase();

        setVehicleData(data);
        try {
            const vehicle = await axios.post('/api/vehicles', form)

            if (vehicle.status == 201) {
                setForm(EMPTY);

                return toast.success("Vehicle register sucessfully")
            }

            // send this "data" object to your MongoDB API

        } catch (error) {
            console.log(error)
            if (error.message == "Request failed with status code 409") {
                return toast.error("Vehicle is already register")
            }

        } finally {
            setLoading(false)
        }


    };

    return (
        <Paper className="mt-8" variant="outlined" sx={{ maxWidth: 800, p: { xs: 2, sm: 4 }, borderRadius: 3 }}>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 700, mb: 3 }}>
                Add vehicle
            </Typography>

            <Box component="form" noValidate onSubmit={handleSubmit}>
                <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
                    {FIELDS.map(({ name, label, hint, options }) => (
                        <TextField
                            key={name}
                            name={name}
                            label={label}
                            value={form[name]}
                            onChange={handleChange}
                            select={Boolean(options)}
                            error={Boolean(errors[name])}
                            helperText={errors[name] || hint || " "}
                        >
                            {options?.map((o) => (
                                <MenuItem key={o} value={o}>{o}</MenuItem>
                            ))}
                        </TextField>
                    ))}
                </Box>

                <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
                    <Button type="submit" disabled={Loading} variant="contained" sx={{ bgcolor: "#00603A", "&:hover": { bgcolor: "#08351F" } }}>
                        {Loading ? "Loading" : "Add vehicle"}
                    </Button>
                    <Button color="inherit" onClick={() => { setForm(EMPTY); setErrors({}); setVehicleData(null); }}>
                        Clear form
                    </Button>
                </Box>
            </Box>

            {vehicleData && (
                <Alert severity="success" sx={{ mt: 3 }}>
                    {vehicleData.vehicleNumber} added to state. It is not saved to the database yet.
                </Alert>
            )}
            <ToastContainer />
        </Paper>
    );
}