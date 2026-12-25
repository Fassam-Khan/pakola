"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Alert, Box, Button, CircularProgress, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Typography,
} from "@mui/material";

export default function AllProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/product");
        const result = await res.json();
        if (!res.ok) throw new Error(result.message);
        setProducts(result);
      } catch (err) {
        setError(err.message || "Could not load products");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const query = search.trim().toLowerCase();
  const rows = products.filter((p) =>
    `${p.productCode} ${p.productName} ${p.size}`.toLowerCase().includes(query)
  );

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, mb: 3 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
          All products
        </Typography>
        <Button component={Link} href="/products" variant="contained" sx={{ bgcolor: "#00603A" }}>
          Add product
        </Button>
      </Box>

      <TextField
        size="small"
        label="Search by code, name or size"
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
                {["Code", "Product name", "Size", "Bottles per case", "Cases", "Total bottles"].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((p) => (
                <TableRow key={p._id} hover>
                  <TableCell>{p.productCode}</TableCell>
                  <TableCell>{p.productName}</TableCell>
                  <TableCell>{p.size}</TableCell>
                  <TableCell>{p.bottlesPerCase}</TableCell>
                  <TableCell>{p.cases}</TableCell>
                  <TableCell>{p.totalBottles}</TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    {products.length ? "No products match your search." : "No products yet. Add your first product."}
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