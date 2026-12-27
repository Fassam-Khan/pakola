"use client";

import { useEffect, useState } from "react";
import { Alert, Box, Button, MenuItem, Paper, TextField, Typography } from "@mui/material";
import GatePassPrint from "@/components/GatePassPrint";

const ROW = { productId: "", cases: "" };
const EMPTY = { distributorId: "", vehicleId: "", driverName: "", preparedBy: "", remarks: "" };
const grid = { display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } };

const getJson = async (url) => {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Could not load data");
  return res.json();
};

export default function CreateGatePassPage() {
  const [lists, setLists] = useState({ parties: [], vehicles: [], products: [] });
  const [form, setForm] = useState(EMPTY);
  const [items, setItems] = useState([ROW]);
  const [nextNo, setNextNo] = useState("");
  const [today, setToday] = useState("");
  const [message, setMessage] = useState(null);
  const [tried, setTried] = useState(false);
  const [savedPass, setSavedPass] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-GB"));
    Promise.all(
      ["/api/distributors", "/api/vehicles", "/api/product", "/api/gatepass"].map(getJson)
    )
      .then(([parties, vehicles, products, number]) => {
        setLists({ parties, vehicles, products });
        setNextNo(number.nextNo);
      })
      .catch((err) => setMessage({ type: "error", text: err.message }));
  }, []);

  const handleChange = ({ target: { name, value } }) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
      // driver name fills in from the vehicle, and can still be changed
      ...(name === "vehicleId" && {
        driverName: lists.vehicles.find((v) => v._id === value)?.driverName || "",
      }),
    }));
  };

  const changeItem = (index, key, value) =>
    setItems((prev) => prev.map((row, i) => (i === index ? { ...row, [key]: value } : row)));

  const productOf = (row) => lists.products.find((p) => p._id === row.productId);
  const totalCases = items.reduce((sum, r) => sum + (Number(r.cases) || 0), 0);
  const totalBottles = items.reduce(
    (sum, r) => sum + (Number(r.cases) || 0) * (productOf(r)?.bottlesPerCase || 0), 0
  );
  const badQty = (value) => !/^[1-9]\d*$/.test(value);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTried(true);
    setMessage(null);
    const missing =
      !form.distributorId || !form.vehicleId || !form.driverName.trim() || !form.preparedBy.trim() ||
      items.some((r) => !r.productId || badQty(r.cases));
    if (missing) return setMessage({ type: "error", text: "Fill all required fields correctly" });

    setSaving(true);
    try {
      const res = await fetch("/api/gatepass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, items }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);
      setMessage({ type: "success", text: `Gate pass ${result.gatePassNo} saved for ${result.partyName}` });
      setNextNo(result.gatePassNo + 1);
      setSavedPass(result);
      setForm(EMPTY);
      setItems([ROW]);
      setTried(false);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const select = (name, label, options, getLabel) => (
    <TextField select required name={name} label={label} value={form[name]}
      onChange={handleChange} error={tried && !form[name]}>
      {options.map((o) => (
        <MenuItem key={o._id} value={o._id}>{getLabel(o)}</MenuItem>
      ))}
    </TextField>
  );

  const text = (name, label, required = true) => (
    <TextField name={name} label={label} required={required} value={form[name]}
      onChange={handleChange} error={tried && required && !form[name].trim()} />
  );

  return (
    <Paper variant="outlined" sx={{ maxWidth: 850, p: { xs: 2, sm: 4 }, borderRadius: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 3 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>Create gate pass</Typography>
        <Typography sx={{ fontWeight: 600 }}>No: {nextNo || "..."} | Date: {today}</Typography>
      </Box>

      {message && <Alert severity={message.type} sx={{ mb: 2 }}>{message.text}</Alert>}

      {savedPass && (
        <Button variant="outlined" onClick={() => window.print()} sx={{ mb: 3 }}>
          Print gate pass {savedPass.gatePassNo}
        </Button>
      )}
      <GatePassPrint pass={savedPass} />

      <Box component="form" noValidate onSubmit={handleSubmit}>
        <Box sx={grid}>
          {select("distributorId", "Party name", lists.parties, (p) => `${p.partyCode} - ${p.partyName}`)}
          {select("vehicleId", "Vehicle number", lists.vehicles, (v) => v.vehicleNumber)}
          {text("driverName", "Driver name")}
          {text("preparedBy", "Prepared by")}
        </Box>

        <Typography sx={{ fontWeight: 700, mt: 3, mb: 1 }}>Products</Typography>
        {items.map((row, i) => (
          <Box key={i} sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
            <TextField select label="Product" value={row.productId} sx={{ flex: 1, minWidth: 220 }}
              error={tried && !row.productId}
              onChange={(e) => changeItem(i, "productId", e.target.value)}>
              {lists.products.map((p) => (
                <MenuItem key={p._id} value={p._id}>{p.productName} ({p.size})</MenuItem>
              ))}
            </TextField>
            <TextField type="number" label="Qty (cases)" value={row.cases} sx={{ width: 130 }}
              error={tried && badQty(row.cases)}
              onChange={(e) => changeItem(i, "cases", e.target.value)} />
            <Button color="error" disabled={items.length === 1}
              onClick={() => setItems((prev) => prev.filter((_, j) => j !== i))}>
              Remove
            </Button>
          </Box>
        ))}
        <Button onClick={() => setItems((prev) => [...prev, ROW])}>+ Add product</Button>

        <Typography sx={{ fontWeight: 700, my: 2 }}>
          Total cases: {totalCases} | Total bottles: {totalBottles}
        </Typography>

        <Box sx={{ display: "grid", gap: 2 }}>
          {text("remarks", "Remarks (optional)", false)}
          <Button type="submit" variant="contained" disabled={saving}
            sx={{ justifySelf: "start", bgcolor: "#00603A" }}>
            {saving ? "Saving..." : "Save gate pass"}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}