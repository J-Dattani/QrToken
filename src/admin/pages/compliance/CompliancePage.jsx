
import { useEffect, useMemo, useState } from "react";

import {
  DownloadRounded,
  HistoryRounded,
  SecurityRounded,
  VerifiedUserRounded,
  AccountBalanceRounded,
} from "@mui/icons-material";

import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Typography,
} from "@mui/material";

import { adminApiRequest } from "../../api/adminApi";

const colors = {
  ink: "#29231E",
  muted: "#887767",
  border: "#E9DCCF",
  green: "#18794E",
  greenBg: "#E4F4EC",
  amber: "#9A6509",
  amberBg: "#FFF1D6",
};

function SectionHeading({ icon: Icon, title, subtitle }) {
  return (
    <Box
      sx={{
        px: 1.7,
        py: 1.4,
        display: "flex",
        alignItems: "center",
        gap: 1,
      }}
    >
      {Icon && (
        <Box
          sx={{
            width: 33,
            height: 33,
            display: "grid",
            placeItems: "center",
            borderRadius: "10px",
            bgcolor: "#F4E8DC",
            color: colors.ink,
            flexShrink: 0,
          }}
        >
          <Icon sx={{ fontSize: 18 }} />
        </Box>
      )}

      <Box>
        <Typography sx={{ fontSize: 13, fontWeight: 800 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ mt: 0.25, fontSize: 10.5, color: colors.muted }}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

function SummaryCard({ label, value, note, icon: Icon, color, bg }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.5,
        minWidth: 0,
        border: `1px solid ${colors.border}`,
        borderRadius: "13px",
        bgcolor: "#FFFFFF",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "3px",
          bgcolor: color,
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box
          sx={{
            width: 34,
            height: 34,
            display: "grid",
            placeItems: "center",
            borderRadius: "10px",
            bgcolor: bg,
            color,
            flexShrink: 0,
          }}
        >
          <Icon sx={{ fontSize: 19 }} />
        </Box>

        <Typography
          sx={{
            fontSize: 10,
            fontWeight: 800,
            color: colors.muted,
            letterSpacing: "0.45px",
            textTransform: "uppercase",
          }}
        >
          {label}
        </Typography>
      </Box>

      <Typography
        sx={{
          mt: 0.9,
          fontSize: 23,
          lineHeight: 1.1,
          fontWeight: 850,
          color: colors.ink,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </Typography>

      <Typography sx={{ mt: 0.5, fontSize: 10, color: colors.muted }}>
        {note}
      </Typography>
    </Paper>
  );
}

function ActionChip({ action }) {
  const isKyc = action === "kyc_approved";

  return (
    <Chip
      label={action || "Unknown"}
      size="small"
      sx={{
        height: 21,
        bgcolor: isKyc ? "#E1F1EB" : "#FFF0D2",
        color: isKyc ? "#187D67" : "#B4770C",
        fontSize: 9,
        fontWeight: 800,
        borderRadius: "7px",
        "& .MuiChip-label": { px: 0.9 },
      }}
    />
  );
}

function formatTimestamp(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function CompliancePage() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminApiRequest("/admin/audit-logs");

      setAuditLogs(Array.isArray(response) ? response : []);
    } catch (err) {
      setError(err.message || "Failed to load audit logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const summary = useMemo(() => {
    return {
      total: auditLogs.length,
      kycApprovals: auditLogs.filter(
        (log) => log.action === "kyc_approved"
      ).length,
      planUpdates: auditLogs.filter(
        (log) => log.action === "plan_update"
      ).length,
    };
  }, [auditLogs]);

  const exportAuditReport = () => {
    const headers = [
      "Timestamp",
      "Administrator",
      "Action",
      "Target Type",
      "Target ID",
      "Details",
    ];

    const escapeCsv = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = auditLogs.map((log) => [
      log.createdAt,
      log.adminName,
      log.action,
      log.targetType,
      log.targetId,
      log.details,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "qrtoken-audit-logs.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ minWidth: 0, color: colors.ink }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          mb: 1.5,
        }}
      >
        <Button
          variant="contained"
          startIcon={<DownloadRounded sx={{ fontSize: 16 }} />}
          onClick={exportAuditReport}
          disabled={!auditLogs.length || loading}
          sx={{
            bgcolor: "#292621",
            color: "#FFFFFF",
            borderRadius: "9px",
            px: 1.6,
            py: 0.8,
            fontSize: 10.5,
            fontWeight: 750,
            textTransform: "none",
            boxShadow: "0 3px 8px rgba(41,38,33,0.12)",
            "&:hover": {
              bgcolor: "#40382D",
              boxShadow: "0 4px 10px rgba(41,38,33,0.16)",
            },
          }}
        >
          Export Audit Report
        </Button>
      </Box>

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
          label="Total audit events"
          value={summary.total}
          note="Records returned by audit API"
          icon={HistoryRounded}
          color="#B17A0B"
          bg="#FFF1D4"
        />

        <SummaryCard
          label="KYC approvals"
          value={summary.kycApprovals}
          note="Recorded KYC approval actions"
          icon={VerifiedUserRounded}
          color={colors.green}
          bg={colors.greenBg}
        />

        <SummaryCard
          label="Plan updates"
          value={summary.planUpdates}
          note="Recorded subscription plan changes"
          icon={AccountBalanceRounded}
          color={colors.amber}
          bg={colors.amberBg}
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
        <SectionHeading
          icon={SecurityRounded}
          title="Platform Audit Trail"
          subtitle="Administrative activity and historical platform changes"
        />

        <Divider sx={{ borderColor: "#F0E7DE" }} />

        {loading ? (
          <Typography sx={{ p: 3, fontSize: 12, color: colors.muted }}>
            Loading audit records...
          </Typography>
        ) : error ? (
          <Box sx={{ p: 2 }}>
            <Typography sx={{ fontSize: 12, color: "#B93832" }}>
              {error}
            </Typography>
            <Button
              onClick={fetchAuditLogs}
              size="small"
              sx={{ mt: 1, textTransform: "none" }}
            >
              Retry
            </Button>
          </Box>
        ) : auditLogs.length === 0 ? (
          <Typography sx={{ p: 3, fontSize: 12, color: colors.muted }}>
            No audit records found.
          </Typography>
        ) : (
          <Box sx={{ width: "100%", overflowX: "auto" }}>
            <Box sx={{ minWidth: 760 }}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns:
                    "150px 120px 125px 100px minmax(250px, 1fr)",
                  alignItems: "center",
                  gap: 1,
                  px: 1.7,
                  py: 1,
                  bgcolor: "#F8F4EF",
                  borderBottom: `1px solid ${colors.border}`,
                }}
              >
                {[
                  "Timestamp",
                  "Administrator",
                  "Action",
                  "Target type",
                  "Log description",
                ].map((heading) => (
                  <Typography
                    key={heading}
                    sx={{
                      fontSize: 9,
                      fontWeight: 850,
                      color: colors.muted,
                      textTransform: "uppercase",
                      letterSpacing: "0.35px",
                    }}
                  >
                    {heading}
                  </Typography>
                ))}
              </Box>

              {auditLogs.map((log, index) => (
                <Box
                  key={log._id}
                  sx={{
                    display: "grid",
                    gridTemplateColumns:
                      "150px 120px 125px 100px minmax(250px, 1fr)",
                    alignItems: "center",
                    gap: 1,
                    px: 1.7,
                    py: 1,
                    borderBottom:
                      index === auditLogs.length - 1
                        ? 0
                        : "1px solid #F3ECE5",
                    "&:hover": { bgcolor: "#FCF8F3" },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 9.5,
                      color: colors.muted,
                      fontFamily: "monospace",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formatTimestamp(log.createdAt)}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 10,
                      fontWeight: 750,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {log.adminName || "—"}
                  </Typography>

                  <Box>
                    <ActionChip action={log.action} />
                  </Box>

                  <Typography sx={{ fontSize: 10, color: colors.muted }}>
                    {log.targetType || "—"}
                  </Typography>

                  <Box>
                    <Typography sx={{ fontSize: 10, color: colors.ink }}>
                      {log.details || "—"}
                    </Typography>
                    {log.targetId && (
                      <Typography
                        sx={{
                          mt: 0.25,
                          fontSize: 9,
                          color: colors.muted,
                          fontFamily: "monospace",
                        }}
                      >
                        ID: {log.targetId}
                      </Typography>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        <Box
          sx={{
            px: 1.7,
            py: 0.9,
            bgcolor: "#FCFAF7",
            borderTop: `1px solid ${colors.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography sx={{ fontSize: 10, color: colors.muted }}>
            Live records from the admin audit API
          </Typography>

          <Typography
            sx={{
              fontSize: 10,
              color: colors.muted,
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            {loading ? "—" : `${auditLogs.length} events`}
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}
