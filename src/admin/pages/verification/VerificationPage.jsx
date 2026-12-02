
import { useEffect, useMemo, useState } from "react";

import {
  CheckCircleRounded,
  CloseRounded,
  DescriptionRounded,
  SearchRounded,
  ShieldRounded,
  VisibilityRounded,
  HourglassTopRounded,
} from "@mui/icons-material";

import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  // Divider,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material";

import {
  getAdminMerchants,
  updateMerchantKyc,
} from "../../api/merchantsApi";

const colors = {
  ink: "#29231E",
  muted: "#887767",
  border: "#E9DCCF",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getKycStatus = (merchant) => {
  if (merchant.kycStatus === "approved") return "Verified";
  if (merchant.kycStatus === "rejected") return "Rejected";
  return "Pending";
};

const getKycDocuments = (merchant) => {
  const documents = merchant.kycDocs || {};

  return [
    documents.pan && "PAN",
    documents.gst && "GST",
    documents.bank && "Bank",
  ].filter(Boolean);
};

function StatusChip({ status }) {
  const styles = {
    Pending: { bg: "#FFF1D6", color: "#9A6509" },
    Rejected: { bg: "#FDE8E7", color: "#B93832" },
    Verified: { bg: "#E4F4EC", color: "#18794E" },
  };

  const style = styles[status] || styles.Pending;

  return (
    <Chip
      label={status}
      size="small"
      sx={{
        height: 25,
        bgcolor: style.bg,
        color: style.color,
        fontSize: 11,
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
        p: 1.7,
        minWidth: 0,
        border: `1px solid ${colors.border}`,
        borderRadius: "12px",
        bgcolor: "#FFFFFF",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            borderRadius: "10px",
            bgcolor: bg,
            color,
          }}
        >
          <Icon sx={{ fontSize: 21 }} />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 11, color: colors.muted }}>
            {label}
          </Typography>

          <Typography sx={{ mt: 0.25, fontSize: 23, fontWeight: 800 }}>
            {value}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}

function DetailRow({ label, value }) {
  if (value === undefined || value === null || value === "") return null;

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 2,
        py: 1.25,
        borderBottom: "1px solid #F0E7DE",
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
          maxWidth: "65%",
        }}
      >
        {value || "—"}
      </Typography>
    </Box>
  );
}

export default function VerificationPage() {
  const [merchants, setMerchants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
const [actionError, setActionError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedMerchant, setSelectedMerchant] = useState(null);

  const fetchMerchants = async () => {
    try {
      setLoading(true);

      const data = await getAdminMerchants();

      setMerchants(data.merchants || []);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load merchant verification data.");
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
      const matchesSearch =
        !query ||
        [
          merchant.name,
          merchant._id,
          merchant.slug,
          merchant.city,
          merchant.address,
          merchant.phone,
          merchant.gstin,
          merchant.fssai,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      const status = getKycStatus(merchant);

      const matchesStatus =
        statusFilter === "All" || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [merchants, search, statusFilter]);

  const pendingCount = merchants.filter(
    (merchant) => merchant.kycStatus !== "approved"
  ).length;

  const verifiedCount = merchants.filter(
    (merchant) => merchant.kycStatus === "approved"
  ).length;

  const activeCount = merchants.filter(
    (merchant) => merchant.status === "active"
  ).length;

const openReview = (merchant) => {
  setSelectedMerchant(merchant);
  setRejectionReason("");
  setActionError("");
  setError("");
};

  const approveMerchant = async () => {
    if (!selectedMerchant?._id) return;

    try {
      setActionLoading(true);
      setError("");

      await updateMerchantKyc(selectedMerchant._id, {
        kycStatus: "approved",
        status: "active",
      });

      await fetchMerchants();
      setSelectedMerchant(null);
    } catch (err) {
      setError(err.message || "Failed to approve merchant.");
    } finally {
      setActionLoading(false);
    }
  };

  const rejectMerchant = async () => {
  if (!selectedMerchant?._id) return;

  if (!rejectionReason.trim()) {
    setActionError("Please enter a rejection reason.");
    return;
  }

  try {
    setActionLoading(true);
    setActionError("");

    await updateMerchantKyc(selectedMerchant._id, {
      kycStatus: "rejected",
      status: "suspended",
      rejectionReason: rejectionReason.trim(),
    });

    await fetchMerchants();
    setSelectedMerchant(null);
    setRejectionReason("");
  } catch (err) {
    setActionError(err.message || "Failed to reject merchant KYC.");
  } finally {
    setActionLoading(false);
  }
};

  return (
    <Box sx={{ minWidth: 0, color: colors.ink }}>
      {error && (
        <Typography
          role="alert"
          sx={{ mb: 1.2, color: "#D32F2F", fontSize: 11 }}
        >
          {error}
        </Typography>
      )}

      {/* Summary cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(4, minmax(0, 1fr))",
          },
          gap: 1.5,
          mb: 2,
        }}
      >
        <SummaryCard
          label="Total merchants"
          value={merchants.length}
          icon={DescriptionRounded}
          color="#765239"
          bg="#F4E8DC"
        />

        <SummaryCard
          label="Pending review"
          value={pendingCount}
          icon={HourglassTopRounded}
          color="#B17A0B"
          bg="#FFF1D4"
        />

        <SummaryCard
          label="Verified merchants"
          value={verifiedCount}
          icon={CheckCircleRounded}
          color="#18794E"
          bg="#E4F4EC"
        />

        <SummaryCard
          label="Active merchants"
          value={activeCount}
          icon={ShieldRounded}
          color="#42649A"
          bg="#EAF0FA"
        />
      </Box>

      {/* Verification table */}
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
            p: 1.7,
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "stretch", md: "center" },
            flexDirection: { xs: "column", md: "row" },
            gap: 1.5,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: 15, fontWeight: 800 }}>
              Merchant verification
            </Typography>

            <Typography sx={{ mt: 0.3, fontSize: 11, color: colors.muted }}>
              {filteredMerchants.length} of {merchants.length} merchants shown
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            <TextField
              size="small"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search merchants..."
              slotProps={{
                input: {
                  startAdornment: (
                    <SearchRounded
                      sx={{ color: colors.muted, mr: 1, fontSize: 19 }}
                    />
                  ),
                },
              }}
              sx={{
                width: { xs: "100%", sm: 220 },
                "& .MuiOutlinedInput-root": {
                  height: 38,
                  borderRadius: "9px",
                  bgcolor: "#FCFAF7",
                  fontSize: 12,
                },
              }}
            />

            <Select
              size="small"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              sx={{
                height: 38,
                minWidth: 145,
                borderRadius: "9px",
                bgcolor: "#FCFAF7",
                fontSize: 12,
              }}
            >
             {["All", "Pending", "Verified", "Rejected"].map((status) => (
                <MenuItem key={status} value={status} sx={{ fontSize: 12 }}>
                  {status === "All" ? "All statuses" : status}
                </MenuItem>
              ))}
            </Select>
          </Box>
        </Box>

        <Box sx={{ overflowX: "auto" }}>
          <Box sx={{ minWidth: 850 }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "minmax(220px, 1.6fr) minmax(180px, 1.2fr) 115px 115px 95px",
                alignItems: "center",
                gap: 1,
                px: 2,
                py: 1.2,
                bgcolor: "#F8F4EF",
                borderTop: `1px solid ${colors.border}`,
                borderBottom: `1px solid ${colors.border}`,
              }}
            >
              {["Merchant", "KYC documents", "Status", "Joined", "Action"].map(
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
              <Box sx={{ py: 7, textAlign: "center" }}>
                <Typography sx={{ fontSize: 12, color: colors.muted }}>
                  Loading merchant records...
                </Typography>
              </Box>
            ) : filteredMerchants.length === 0 ? (
              <Box sx={{ py: 7, textAlign: "center" }}>
                <DescriptionRounded
                  sx={{ fontSize: 30, color: "#B7A594" }}
                />

                <Typography sx={{ mt: 1, fontSize: 13, fontWeight: 750 }}>
                  No verification requests found
                </Typography>

                <Typography sx={{ mt: 0.5, fontSize: 11, color: colors.muted }}>
                  Try another search term or status filter.
                </Typography>
              </Box>
            ) : (
              filteredMerchants.map((merchant, index) => {
                const documents = getKycDocuments(merchant);

                return (
                  <Box
                    key={merchant._id}
                    sx={{
                      display: "grid",
                      gridTemplateColumns:
                        "minmax(220px, 1.6fr) minmax(180px, 1.2fr) 115px 115px 95px",
                      alignItems: "center",
                      gap: 1,
                      px: 2,
                      py: 1.5,
                      borderBottom:
                        index === filteredMerchants.length - 1
                          ? 0
                          : "1px solid #F0E7DE",
                      "&:hover": { bgcolor: "#FCFAF7" },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        minWidth: 0,
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: "#F4E8DC",
                          color: "#765239",
                          fontSize: 12,
                          fontWeight: 800,
                        }}
                      >
                        {(merchant.name || "M")
                          .split(" ")
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join("")}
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
                          sx={{ mt: 0.25, fontSize: 10.5, color: colors.muted }}
                        >
                          {merchant.city || "—"} · {merchant._id}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: 11, fontWeight: 650 }}>
                        {documents.length} documents
                      </Typography>

                      <Typography
                        sx={{
                          mt: 0.3,
                          fontSize: 10,
                          color: colors.muted,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {documents.length > 0
                          ? documents.join(", ")
                          : "No document metadata"}
                      </Typography>
                    </Box>

                    <StatusChip status={getKycStatus(merchant)} />

                    <Typography sx={{ fontSize: 10.5, color: colors.muted }}>
                      {formatDate(merchant.createdAt)}
                    </Typography>

                    <Button
                      size="small"
                      startIcon={<VisibilityRounded sx={{ fontSize: 16 }} />}
                      onClick={() => openReview(merchant)}
                      sx={{
                        minWidth: 0,
                        justifyContent: "flex-start",
                        color: "#765239",
                        fontSize: 11,
                        fontWeight: 750,
                        textTransform: "none",
                      }}
                    >
                      Review
                    </Button>
                  </Box>
                );
              })
            )}
          </Box>
        </Box>

        <Box
          sx={{
            px: 2,
            py: 1.2,
            display: "flex",
            justifyContent: "space-between",
            gap: 1,
            bgcolor: "#FCFAF7",
            borderTop: `1px solid ${colors.border}`,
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

      {/* Review dialog */}
      <Dialog
        open={Boolean(selectedMerchant)}
        onClose={() => !actionLoading && setSelectedMerchant(null)}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: "16px",
            border: `1px solid ${colors.border}`,
          },
        }}
      >
        {selectedMerchant && (
          <>
            <DialogTitle
              sx={{
                px: 2.5,
                py: 2,
                display: "flex",
                alignItems: "center",
                gap: 1,
                fontSize: 17,
                fontWeight: 800,
              }}
            >
              Review verification

              <Box sx={{ flex: 1 }} />

              <Button
                size="small"
                disabled={actionLoading}
                onClick={() => setSelectedMerchant(null)}
                sx={{ minWidth: 0, color: colors.muted }}
                aria-label="Close"
              >
                <CloseRounded />
              </Button>
            </DialogTitle>

            <DialogContent dividers sx={{ p: 2.5 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.3,
                  mb: 2,
                }}
              >
                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: "#F4E8DC",
                    color: "#765239",
                    fontWeight: 800,
                  }}
                >
                  {(selectedMerchant.name || "M").slice(0, 1)}
                </Avatar>

                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: 16, fontWeight: 800 }}>
                    {selectedMerchant.name}
                  </Typography>

                  <Typography sx={{ fontSize: 11, color: colors.muted }}>
                    {selectedMerchant._id}
                  </Typography>
                </Box>

                <Box sx={{ flex: 1 }} />

                <StatusChip status={getKycStatus(selectedMerchant)} />
              </Box>

              <DetailRow label="Merchant ID" value={selectedMerchant._id} />
              <DetailRow label="City" value={selectedMerchant.city} />
              <DetailRow label="Address" value={selectedMerchant.address} />
              <DetailRow label="Phone" value={selectedMerchant.phone} />
              <DetailRow label="Store slug" value={selectedMerchant.slug} />
              <DetailRow label="GSTIN" value={selectedMerchant.gstin} />
              <DetailRow label="FSSAI" value={selectedMerchant.fssai} />
              <DetailRow label="Merchant status" value={formatLabel(selectedMerchant.status)} />
              <DetailRow label="KYC status" value={formatLabel(selectedMerchant.kycStatus)} />
              <DetailRow label="Submitted" value={formatDate(selectedMerchant.createdAt)} />

              <Typography
                sx={{ mt: 2.2, mb: 1, fontSize: 13, fontWeight: 800 }}
              >
                KYC document metadata
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {getKycDocuments(selectedMerchant).length > 0 ? (
                  getKycDocuments(selectedMerchant).map((document) => (
                    <Paper
                      key={document}
                      elevation={0}
                      sx={{
                        p: 1.2,
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        border: `1px solid ${colors.border}`,
                        borderRadius: "9px",
                      }}
                    >
                      <DescriptionRounded
                        sx={{ color: "#765239", fontSize: 20 }}
                      />

                      <Typography sx={{ flex: 1, fontSize: 12, fontWeight: 600 }}>
                        {document}
                      </Typography>

                      <Chip
                        size="small"
                        label="Available"
                        sx={{
                          height: 22,
                          fontSize: 10,
                          bgcolor: "#E4F4EC",
                          color: "#18794E",
                        }}
                      />
                    </Paper>
                  ))
                ) : (
                  <Typography sx={{ fontSize: 11, color: colors.muted }}>
                    No KYC document metadata is available for this merchant.
                  </Typography>
                )}
              </Box>

              <Typography sx={{ mt: 1, fontSize: 10.5, color: colors.muted }}>
                Document metadata only. The current API does not provide document file previews here.
              </Typography>

           {actionError && (
  <Typography
    role="alert"
    sx={{ mt: 2, color: "#D32F2F", fontSize: 11 }}
  >
    {actionError}
  </Typography>
)}

{selectedMerchant.kycStatus !== "approved" &&
 selectedMerchant.kycStatus !== "rejected" ? (
  <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
    <TextField
      fullWidth
      multiline
      minRows={2}
      label="Rejection reason"
      placeholder="e.g. GST certificate unclear / PAN mismatch"
      value={rejectionReason}
      onChange={(event) => {
        setRejectionReason(event.target.value);
        setActionError("");
      }}
      disabled={actionLoading}
      size="small"
    />

    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
      <Button
        variant="outlined"
        onClick={rejectMerchant}
        disabled={actionLoading}
        sx={{
          color: "#B93832",
          borderColor: "#B93832",
          borderRadius: "9px",
          fontSize: 12,
          textTransform: "none",
        }}
      >
        {actionLoading ? "Processing..." : "Reject KYC"}
      </Button>

      <Button
        variant="contained"
        startIcon={<CheckCircleRounded />}
        onClick={approveMerchant}
        disabled={actionLoading}
        sx={{
          bgcolor: "#18794E",
          borderRadius: "9px",
          fontSize: 12,
          textTransform: "none",
          "&:hover": { bgcolor: "#12633F" },
        }}
      >
        {actionLoading ? "Processing..." : "Approve merchant"}
      </Button>
    </Box>
  </Box>
) : (
  <Typography sx={{ mt: 2, fontSize: 11, color: colors.muted }}>
    This merchant's KYC has already been {selectedMerchant.kycStatus}.
  </Typography>
)}
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
}

function formatLabel(value) {
  if (!value) return "—";

  return value.charAt(0).toUpperCase() + value.slice(1);
}
