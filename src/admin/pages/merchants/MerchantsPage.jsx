
import { useEffect, useMemo, useState } from "react";

import {
  CheckCircleRounded,
  CloseRounded,
  StorefrontRounded,
  VerifiedUserRounded,
} from "@mui/icons-material";

import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material";

import {
  getAdminMerchants,
  getAdminMerchantById,
  updateMerchantKyc,
  updateMerchantStatus,
} from "../../api/merchantsApi";

const colors = {
  ink: "#29231E",
  muted: "#887767",
  border: "#E9DCCF",
  gold: "#E6A23C",
  cream: "#F8F3ED",
};

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatLabel(value) {
  if (!value) return "Not available";

  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function StatusChip({ label }) {
  const normalized = String(label || "").toLowerCase();

  const styles = {
    active: { bg: "#E4F4EC", color: "#18794E" },
    approved: { bg: "#E4F4EC", color: "#18794E" },
    pending: { bg: "#FFF1D6", color: "#9A6509" },
    suspended: { bg: "#FCE8E6", color: "#B93832" },
    free: { bg: "#F2EEE8", color: "#786B5C" },
    starter: { bg: "#EAF0FA", color: "#42649A" },
    growth: { bg: "#E4F4EC", color: "#18794E" },
  };

  const style = styles[normalized] || {
    bg: "#F2EEE8",
    color: "#786B5C",
  };

  return (
    <Chip
      label={formatLabel(label)}
      size="small"
      sx={{
        height: 23,
        bgcolor: style.bg,
        color: style.color,
        fontSize: 10.5,
        fontWeight: 700,
        borderRadius: "7px",
      }}
    />
  );
}

function SummaryCard({ label, value, icon: Icon, color, bg }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.6,
        minWidth: 0,
        border: `1px solid ${colors.border}`,
        borderRadius: "12px",
        bgcolor: "#FFFFFF",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.1 }}>
        <Box
          sx={{
            width: 35,
            height: 35,
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            borderRadius: "10px",
            bgcolor: bg,
            color,
          }}
        >
          <Icon sx={{ fontSize: 20 }} />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 11, color: colors.muted }}>
            {label}
          </Typography>
          <Typography sx={{ mt: 0.25, fontSize: 22, fontWeight: 800 }}>
            {value}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}

export default function MerchantsPage() {
  const [merchants, setMerchants] = useState([]);
  const [totalMerchants, setTotalMerchants] = useState(0);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [verificationFilter, setVerificationFilter] = useState("All");

  const [selectedMerchant, setSelectedMerchant] = useState(null);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [updatingKyc, setUpdatingKyc] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchMerchants = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminMerchants();
      const records = Array.isArray(data?.merchants)
        ? data.merchants
        : [];

      setMerchants(records);
      setTotalMerchants(Number(data?.total) || records.length);
    } catch (err) {
      setError(err.message || "Failed to load merchants.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMerchants();
  }, []);

  const filteredMerchants = useMemo(() => {
    const query = search.trim().toLowerCase();

    return merchants.filter((merchant) => {
      const searchableValues = [
        merchant.name,
        merchant._id,
        merchant.city,
        merchant.address,
        merchant.phone,
        merchant.slug,
        merchant.gstin,
        merchant.fssai,
      ];

      const matchesSearch =
        !query ||
        searchableValues.some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "All" ||
        String(merchant.status || "").toLowerCase() ===
          statusFilter.toLowerCase();

      const matchesVerification =
        verificationFilter === "All" ||
        String(merchant.kycStatus || "").toLowerCase() ===
          verificationFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesVerification;
    });
  }, [merchants, search, statusFilter, verificationFilter]);

  const activeCount = merchants.filter(
    (merchant) => merchant.status === "active"
  ).length;

  const pendingCount = merchants.filter(
    (merchant) => merchant.kycStatus === "pending"
  ).length;

  const openMerchantDetails = async (merchant) => {
    setSelectedMerchant(merchant);
    setActionError("");

    try {
      setDetailsLoading(true);

      const details = await getAdminMerchantById(merchant._id);

      // The details endpoint returns the merchant object directly.
      setSelectedMerchant(details);
    } catch (err) {
      setActionError(
        err.message || "Could not load the latest merchant details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const approveMerchantKyc = async () => {
    if (!selectedMerchant?._id) return;

    try {
      setUpdatingKyc(true);
      setActionError("");

      await updateMerchantKyc(selectedMerchant._id, {
        kycStatus: "approved",
        status: "active",
      });

      await fetchMerchants();

      const updatedMerchant = await getAdminMerchantById(
        selectedMerchant._id
      );

      setSelectedMerchant(updatedMerchant);
    } catch (err) {
      setActionError(err.message || "Failed to approve merchant KYC.");
    } finally {
      setUpdatingKyc(false);
    }
  };

  const toggleMerchantStatus = async () => {
  if (!selectedMerchant?._id) return;

  const newStatus =
    selectedMerchant.status === "active" ? "suspended" : "active";

  try {
    setUpdatingStatus(true);
    setActionError("");

    await updateMerchantStatus(selectedMerchant._id, newStatus);

    await fetchMerchants();

    const updatedMerchant = await getAdminMerchantById(
      selectedMerchant._id
    );

    setSelectedMerchant(updatedMerchant);
  } catch (err) {
    setActionError(err.message || "Failed to update merchant status.");
  } finally {
    setUpdatingStatus(false);
  }
};

  return (
    <Box sx={{ color: colors.ink, minWidth: 0 }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(3, minmax(0, 1fr))",
          },
          gap: 1.2,
          mb: 1.7,
        }}
      >
        <SummaryCard
          label="Total merchants"
          value={totalMerchants}
          icon={StorefrontRounded}
          color="#765239"
          bg="#F4E8DC"
        />

        <SummaryCard
          label="Active merchants"
          value={activeCount}
          icon={CheckCircleRounded}
          color="#18794E"
          bg="#E4F4EC"
        />

        <SummaryCard
          label="Pending verification"
          value={pendingCount}
          icon={VerifiedUserRounded}
          color="#B17A0B"
          bg="#FFF1D4"
        />
      </Box>

      <Paper
        elevation={0}
        sx={{
          border: `1px solid ${colors.border}`,
          borderRadius: "13px",
          bgcolor: "#FFFFFF",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            p: 1.5,
            display: "flex",
            alignItems: { xs: "stretch", md: "center" },
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            gap: 1.1,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: 14, fontWeight: 800 }}>
              Registered merchants
            </Typography>

            <Typography sx={{ mt: 0.25, fontSize: 11, color: colors.muted }}>
              {filteredMerchants.length} of {totalMerchants} merchants shown
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 0.8,
              alignItems: "center",
            }}
          >
            <TextField
              size="small"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search merchants..."
              sx={{
                width: { xs: "100%", sm: 210 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: "9px",
                  fontSize: 12,
                  bgcolor: "#FCFAF7",
                  height: 36,
                },
              }}
            />

            <Select
              size="small"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              sx={{
                height: 36,
                minWidth: 120,
                borderRadius: "9px",
                fontSize: 12,
                bgcolor: "#FCFAF7",
              }}
            >
              {["All", "Active", "Pending", "Suspended"].map((value) => (
                <MenuItem key={value} value={value} sx={{ fontSize: 12 }}>
                  {value === "All" ? "All statuses" : value}
                </MenuItem>
              ))}
            </Select>

            <Select
              size="small"
              value={verificationFilter}
              onChange={(event) => setVerificationFilter(event.target.value)}
              sx={{
                height: 36,
                minWidth: 140,
                borderRadius: "9px",
                fontSize: 12,
                bgcolor: "#FCFAF7",
              }}
            >
              {["All", "Approved", "Pending"].map((value) => (
                <MenuItem key={value} value={value} sx={{ fontSize: 12 }}>
                  {value === "All" ? "All verification" : value}
                </MenuItem>
              ))}
            </Select>
          </Box>
        </Box>

        {error && (
          <Box sx={{ px: 1.8, py: 1.2 }}>
            <Typography sx={{ color: "#B93832", fontSize: 12 }}>
              {error}
            </Typography>

            <Button
              size="small"
              onClick={fetchMerchants}
              sx={{ mt: 0.5, color: "#765239" }}
            >
              Retry
            </Button>
          </Box>
        )}

        <Box sx={{ width: "100%", overflowX: "auto" }}>
          <Box sx={{ minWidth: 800 }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "minmax(220px, 1.7fr) minmax(130px, 1fr) 105px 105px 100px 52px",
                gap: 1,
                px: 1.8,
                py: 1.1,
                bgcolor: "#F8F4EF",
                borderTop: `1px solid ${colors.border}`,
                borderBottom: `1px solid ${colors.border}`,
              }}
            >
              {["Merchant", "Plan", "Status", "Verification", "Joined", "View"].map(
                (heading) => (
                  <Typography
                    key={heading}
                    sx={{
                      fontSize: 10.5,
                      fontWeight: 800,
                      color: colors.muted,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {heading}
                  </Typography>
                )
              )}
            </Box>

            {loading ? (
              <Box sx={{ py: 6, textAlign: "center" }}>
                <Typography sx={{ fontSize: 13, color: colors.muted }}>
                  Loading merchants...
                </Typography>
              </Box>
            ) : filteredMerchants.length === 0 ? (
              <Box sx={{ py: 6, textAlign: "center" }}>
                <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                  No merchants found
                </Typography>
                <Typography sx={{ mt: 0.4, fontSize: 11, color: colors.muted }}>
                  Try changing your search or filters.
                </Typography>
              </Box>
            ) : (
              filteredMerchants.map((merchant, index) => (
                <Box
                  key={merchant._id}
                  sx={{
                    display: "grid",
                    gridTemplateColumns:
                      "minmax(220px, 1.7fr) minmax(130px, 1fr) 105px 105px 100px 52px",
                    gap: 1,
                    alignItems: "center",
                    px: 1.8,
                    py: 1.25,
                    borderBottom:
                      index === filteredMerchants.length - 1
                        ? 0
                        : "1px solid #F0E7DE",
                    "&:hover": { bgcolor: "#FCFAF7" },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Avatar
                      sx={{
                        width: 34,
                        height: 34,
                        bgcolor: "#F4E8DC",
                        color: "#765239",
                        fontSize: 12,
                        fontWeight: 800,
                      }}
                    >
                      {(merchant.name || "M").slice(0, 1).toUpperCase()}
                    </Avatar>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: 12,
                          fontWeight: 750,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {merchant.name || "Unnamed merchant"}
                      </Typography>

                      <Typography
                        sx={{
                          mt: 0.25,
                          fontSize: 10.5,
                          color: colors.muted,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {merchant.city || "City not provided"} ·{" "}
                        {merchant._id}
                      </Typography>
                    </Box>
                  </Box>

                  <Box>
                    <StatusChip label={merchant.plan} />
                  </Box>

                  <StatusChip label={merchant.status} />
                  <StatusChip label={merchant.kycStatus} />

                  <Typography sx={{ fontSize: 10.5, color: colors.muted }}>
                    {formatDate(merchant.createdAt)}
                  </Typography>

                  <Button
                    size="small"
                    onClick={() => openMerchantDetails(merchant)}
                    sx={{
                      minWidth: 0,
                      px: 0.5,
                      color: colors.muted,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    View
                  </Button>
                </Box>
              ))
            )}
          </Box>
        </Box>

        <Box
          sx={{
            px: 1.8,
            py: 1.1,
            borderTop: `1px solid ${colors.border}`,
            bgcolor: "#FCFAF7",
            display: "flex",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography sx={{ fontSize: 10.5, color: colors.muted }}>
            Live data · Admin API
          </Typography>

          <Typography sx={{ fontSize: 10.5, color: colors.muted }}>
            Showing {filteredMerchants.length} records
          </Typography>
        </Box>
      </Paper>

      <Dialog
        open={Boolean(selectedMerchant)}
        onClose={() => setSelectedMerchant(null)}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: "15px",
            border: `1px solid ${colors.border}`,
          },
        }}
      >
        {selectedMerchant && (
          <>
            <DialogTitle
              sx={{
                px: 2.2,
                py: 1.8,
                display: "flex",
                alignItems: "center",
                gap: 1,
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              Merchant details

              <Box sx={{ flex: 1 }} />

              <IconButton
                size="small"
                onClick={() => setSelectedMerchant(null)}
                aria-label="Close merchant details"
              >
                <CloseRounded />
              </IconButton>
            </DialogTitle>

            <DialogContent
              dividers
              sx={{
                p: 2.2,
                maxHeight: "75vh",
                overflowY: "auto",
              }}
            >
              {detailsLoading ? (
                <Typography sx={{ fontSize: 13, color: colors.muted }}>
                  Loading merchant details...
                </Typography>
              ) : (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.6 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                    <Avatar
                      sx={{
                        width: 52,
                        height: 52,
                        bgcolor: "#F4E8DC",
                        color: "#765239",
                        fontWeight: 800,
                        fontSize: 20,
                      }}
                    >
                      {(selectedMerchant.name || "M")
                        .slice(0, 1)
                        .toUpperCase()}
                    </Avatar>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: 17, fontWeight: 800 }}>
                        {selectedMerchant.name}
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: 11,
                          color: colors.muted,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {selectedMerchant._id}
                      </Typography>
                    </Box>
                  </Box>

                  {[
                    ["City", selectedMerchant.city],
                    ["Address", selectedMerchant.address],
                    ["Phone", selectedMerchant.phone],
                    ["Storefront slug", selectedMerchant.slug],
                    ["GSTIN", selectedMerchant.gstin],
                    ["FSSAI", selectedMerchant.fssai],
                    ["Joined", formatDate(selectedMerchant.createdAt)],
                    ["Monthly recurring revenue", formatCurrency(selectedMerchant.mrr)],
                    ["Total GMV", formatCurrency(selectedMerchant.totalGmv)],
                    ["Today's orders", selectedMerchant.todayOrders],
                    ["Table count", selectedMerchant.tableCount],
                  ]
                    .filter(
                      ([, value]) =>
                        value !== undefined &&
                        value !== null &&
                        value !== ""
                    )
                    .map(([label, value]) => (
                      <Box
                        key={label}
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: 2,
                          borderBottom: "1px solid #F0E7DE",
                          pb: 1,
                        }}
                      >
                        <Typography sx={{ fontSize: 12, color: colors.muted }}>
                          {label}
                        </Typography>

                        <Typography
                          sx={{
                            fontSize: 12,
                            fontWeight: 650,
                            textAlign: "right",
                            overflowWrap: "anywhere",
                          }}
                        >
                          {value}
                        </Typography>
                      </Box>
                    ))}

                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    <StatusChip label={selectedMerchant.status} />
                    <StatusChip label={selectedMerchant.kycStatus} />
                    <StatusChip label={selectedMerchant.plan} />
                  </Box>

                  {actionError && (
                    <Typography
                      role="alert"
                      sx={{
                        color: "#B93832",
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {actionError}
                    </Typography>
                  )}

                  <Button
  fullWidth
  variant="outlined"
  disabled={updatingStatus || detailsLoading}
  onClick={toggleMerchantStatus}
  sx={{
    borderRadius: "9px",
    fontSize: 12,
    fontWeight: 700,
    textTransform: "none",
    color:
      selectedMerchant.status === "active" ? "#B93832" : "#18794E",
    borderColor:
      selectedMerchant.status === "active" ? "#B93832" : "#18794E",
  }}
>
  {updatingStatus
    ? "Updating..."
    : selectedMerchant.status === "active"
      ? "Suspend Merchant"
      : "Activate Merchant"}
</Button>

                  {selectedMerchant.kycStatus === "pending" && (
                    <>
                      <Divider sx={{ borderColor: "#EFE5DB" }} />

                      <Button
                        variant="contained"
                        disabled={updatingKyc}
                        onClick={approveMerchantKyc}
                        sx={{
                          bgcolor: "#292621",
                          borderRadius: "9px",
                          fontSize: 12,
                          "&:hover": { bgcolor: "#40382D" },
                        }}
                      >
                        {updatingKyc ? "Approving..." : "Approve KYC"}
                      </Button>
                    </>
                  )}
                </Box>
              )}
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
}
