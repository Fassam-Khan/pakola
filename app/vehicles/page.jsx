"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Alert, Box, Button, CircularProgress, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";

export default function AllVehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/vehicles");
        const result = await res.json();
        if (!res.ok) throw new Error(result.message);
        setVehicles(result);
      } catch (err) {
        setError(err.message || "Could not load vehicles");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const query = search.trim().toLowerCase();
  const rows = vehicles.filter((v) =>
    `${v.vehicleNumber} ${v.driverName} ${v.company || ""}`.toLowerCase().includes(query)
  );

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, mb: 3 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
          All vehicles
        </Typography>
        <Button component={Link} href="/vehicle" variant="contained" sx={{ bgcolor: "#00603A" }}>
          Add vehicle
        </Button>
      </Box>

      <TextField
        size="small"
        label="Search by number, driver or company"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 2, width: { xs: "100%", sm: 320 } }}
      />

      {error ? (
        <Alert severity="error">{error}</Alert>
      ) : loading ? (
        <CircularProgress />
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                {["Vehicle number", "Type", "Make and model", "Driver", "CNIC", "Phone", "Company", "Remarks"].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((v) => (
                <TableRow key={v._id} hover>
                  <TableCell>{v.vehicleNumber || "-"}</TableCell>
                  <TableCell>{v.vehicleType || "-"}</TableCell>
                  <TableCell>{v.model || "-"}</TableCell>
                  <TableCell>{v.driverName || "-"}</TableCell>
                  <TableCell>{v.driverCnic || "-"}</TableCell>
                  <TableCell>{v.driverPhone || "-"}</TableCell>
                  <TableCell>{v.company || "-"}</TableCell>
                  <TableCell>{v.remarks || "-"}</TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    {vehicles.length ? "No vehicles match your search." : "No vehicles yet. Add your first vehicle."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}