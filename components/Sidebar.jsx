"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Collapse,
  Typography, Avatar, IconButton, useMediaQuery, useTheme,
} from "@mui/material";
import {
  DashboardOutlined, BadgeOutlined, LocalShippingOutlined, PeopleAltOutlined,
  FactCheckOutlined, AssessmentOutlined, SettingsOutlined, ExpandLess,
  ExpandMore, LogoutOutlined, MenuRounded, Inventory2Outlined,
} from "@mui/icons-material";

const WIDTH = 264;
const GREEN = "#00603A";
const LIME = "#B5E05A";

const MENU = [
  { label: "Dashboard", path: "/dashboard", icon: <DashboardOutlined /> },
  {
    label: "Gate passes", icon: <BadgeOutlined />,
    children: [
      { label: "Create gate pass", path: "/gatepass/create" },
      { label: "All gate passes", path: "/gatepass" },
      { label: "Returnable items", path: "/gatepass/returnable" },
    ],
  },
  {
    label: "Products", icon: <BadgeOutlined />,
    children: [
      { label: "All products", path: "/products" },
      { label: "Create product", path: "/products/new" },
      { label: "Returnable items", path: "/products/return" },
    ],
  },
  {
    label: "Vehicles", icon: <BadgeOutlined />,
    children: [
      { label: "All Vehicles", path: "/vehicles" },
      { label: "Add Vehicle", path: "/vehicle" },


    ],
  },
    {
    label: "Distributors", icon: <BadgeOutlined />,
    children: [
      { label: "All Distributors", path: "/distributors" },
      { label: "Add Distributor", path: "/distributors/new" },


    ],
  },
  { label: "Approvals", path: "/approvals", icon: <FactCheckOutlined /> },
  { label: "Visitors", path: "/visitors", icon: <PeopleAltOutlined /> },
  { label: "Reports", path: "/reports", icon: <AssessmentOutlined /> },
  { label: "Settings", path: "/settings", icon: <SettingsOutlined /> },
];

const itemSx = {
  borderRadius: 2,
  mb: 0.5,
  color: "rgba(255,255,255,0.85)",
  "& .MuiListItemIcon-root": { color: "inherit", minWidth: 38 },
  "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
  "&.Mui-selected, &.Mui-selected:hover": { bgcolor: LIME, color: "#08351F" },
  "&.Mui-focusVisible": { outline: `2px solid ${LIME}` },
};

export default function Sidebar({
  onLogout = () => { },
  user = { name: "Admin", role: "Security officer" },
}) {
  const router = useRouter();
  const activePath = usePathname();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState("Gate passes");

  const go = (path) => {
    router.push(path);
    setMobileOpen(false);
  };

  const content = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ px: 3, py: 2.5 }}>
        <Typography sx={{ fontSize: 30, fontWeight: 900, fontStyle: "italic", lineHeight: 1 }}>
          Pakola
        </Typography>
        <Typography sx={{ fontSize: 13, color: LIME, mt: 0.5 }}>
          Gate pass system
        </Typography>
      </Box>

      <List component="nav" sx={{ px: 1.5, flex: 1, overflowY: "auto" }}>
        {MENU.map((item) => {
          const isOpen = openGroup === item.label;
          const childActive = item.children?.some((c) => c.path === activePath);

          return (
            <Box key={item.label}>
              <ListItemButton
                sx={itemSx}
                selected={item.path === activePath || (childActive && !isOpen)}
                aria-expanded={item.children ? isOpen : undefined}
                onClick={() =>
                  item.children
                    ? setOpenGroup(isOpen ? "" : item.label)
                    : go(item.path)
                }
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
                {item.children && (isOpen ? <ExpandLess /> : <ExpandMore />)}
              </ListItemButton>

              {item.children && (
                <Collapse in={isOpen} unmountOnExit>
                  <List disablePadding>
                    {item.children.map((child) => (
                      <ListItemButton
                        key={child.path}
                        sx={{ ...itemSx, pl: 6.75 }}
                        selected={child.path === activePath}
                        onClick={() => go(child.path)}
                      >
                        <ListItemText
                          primary={child.label}
                          primaryTypographyProps={{ fontSize: 14 }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Collapse>
              )}
            </Box>
          );
        })}
      </List>

      <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 1.5, borderTop: "1px solid rgba(255,255,255,0.15)" }}>
        <Avatar sx={{ bgcolor: LIME, color: GREEN, fontWeight: 700 }}>
          {user.name.charAt(0)}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: 14, fontWeight: 600 }}>{user.name}</Typography>
          <Typography noWrap sx={{ fontSize: 12, opacity: 0.7 }}>{user.role}</Typography>
        </Box>
        <IconButton onClick={onLogout} aria-label="Log out" sx={{ color: "inherit" }}>
          <LogoutOutlined />
        </IconButton>
      </Box>
    </Box>
  );

  return (
    <>
      {isMobile && !mobileOpen && (
        <IconButton
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          sx={{
            position: "fixed", top: 12, left: 12, zIndex: theme.zIndex.appBar + 1,
            bgcolor: GREEN, color: "#fff", "&:hover": { bgcolor: GREEN },
          }}
        >
          <MenuRounded />
        </IconButton>
      )}

      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={isMobile ? mobileOpen : true}
        onClose={() => setMobileOpen(false)}
        sx={{
          width: isMobile ? 0 : WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: WIDTH, boxSizing: "border-box", border: 0,
            bgcolor: GREEN, color: "#fff",
          },
        }}
      >
        {content}
      </Drawer>
    </>
  );
}