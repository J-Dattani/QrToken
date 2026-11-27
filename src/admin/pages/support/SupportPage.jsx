
import { useEffect, useState } from "react";
import {
  HeadsetMicRounded,
  DescriptionRounded,
} from "@mui/icons-material";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import { adminApiRequest } from "../../api/adminApi";

const COLORS = {
  paper: "#FFFFFF",
  text: "#2D1F18",
  muted: "#887767",
  border: "#E9DCCF",
};

export default function SupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await adminApiRequest("/admin/tickets");

        setTickets(Array.isArray(response) ? response : []);
      } catch (err) {
        setError(err.message || "Failed to load support tickets.");
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  return (
    <Box sx={{ minWidth: 0, width: "100%", color: COLORS.text }}>
      {/* Summary */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(2, minmax(0, 1fr))",
          },
          gap: 1.5,
          mb: 2,
          maxWidth: 520,
        }}
      >
        <Box
          sx={{
            minWidth: 0,
            p: 2,
            bgcolor: COLORS.paper,
            border: `1px solid ${COLORS.border}`,
            borderRadius: "14px",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "11px",
                bgcolor: "#F5E8DA",
                color: "#6F4E37",
              }}
            >
              <HeadsetMicRounded />
            </Box>

            <Typography
              sx={{ fontSize: 12.5, color: COLORS.muted, fontWeight: 600 }}
            >
              Total tickets
            </Typography>
          </Box>

          <Typography
            sx={{
              mt: 1.2,
              fontSize: 27,
              lineHeight: 1.2,
              fontWeight: 800,
              color: COLORS.text,
            }}
          >
            {loading ? "—" : tickets.length}
          </Typography>

          <Typography sx={{ mt: 0.5, fontSize: 11.5, color: COLORS.muted }}>
            Records returned by the API
          </Typography>
        </Box>
      </Box>

      {/* Tickets table */}
      <Box
        sx={{
          border: `1px solid ${COLORS.border}`,
          borderRadius: "15px",
          overflow: "hidden",
          bgcolor: COLORS.paper,
        }}
      >
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
            borderBottom: `1px solid ${COLORS.border}`,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: 17, fontWeight: 800 }}>
              Support tickets
            </Typography>

            <Typography sx={{ mt: 0.4, fontSize: 12, color: COLORS.muted }}>
              {loading
                ? "Loading support records..."
                : `${tickets.length} tickets available`}
            </Typography>
          </Box>
        </Box>

        {error && (
          <Box sx={{ px: 2, py: 2 }}>
            <Typography sx={{ fontSize: 13, color: "#C62828" }}>
              {error}
            </Typography>
          </Box>
        )}

        <TableContainer sx={{ overflowX: "auto" }}>
          <Table
            size="small"
            sx={{
              minWidth: 650,
              "& .MuiTableCell-root": {
                px: 2,
                borderBottom: "1px solid #F0E5DB",
              },
            }}
          >
            <TableHead>
              <TableRow
                sx={{
                  bgcolor: "#F8F4EF",
                  "& .MuiTableCell-root": {
                    py: 1.5,
                    fontSize: 11.5,
                    fontWeight: 800,
                    color: COLORS.muted,
                    whiteSpace: "nowrap",
                  },
                }}
              >
                <TableCell>TICKET ID</TableCell>
                <TableCell>DETAILS</TableCell>
                <TableCell>CREATED</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 6 }}>
                    <Typography sx={{ fontSize: 13, color: COLORS.muted }}>
                      Loading support tickets...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 6 }}>
                    <Typography sx={{ fontSize: 13, color: COLORS.muted }}>
                      Unable to display support tickets.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : tickets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 6 }}>
                    <DescriptionRounded
                      sx={{ fontSize: 36, color: "#B8A28E", mb: 1 }}
                    />

                    <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                      No support tickets available
                    </Typography>

                    <Typography
                      sx={{ mt: 0.5, fontSize: 12, color: COLORS.muted }}
                    >
                      Support ticket records will appear here when available.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                tickets.map((ticket, index) => (
                  <TableRow
                    key={ticket._id || index}
                    hover
                    sx={{
                      "&:hover": { bgcolor: "#FCF8F3" },
                      "& .MuiTableCell-root": {
                        py: 1.8,
                        verticalAlign: "middle",
                      },
                    }}
                  >
                    <TableCell>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 700 }}>
                        {ticket._id || "—"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 12.5,
                          color: COLORS.text,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {ticket.subject || ticket.message || "—"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 12,
                          color: "#6F5543",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {ticket.createdAt
                          ? new Date(ticket.createdAt).toLocaleDateString(
                              "en-IN"
                            )
                          : "—"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Box
          sx={{
            px: 2,
            py: 1.3,
            borderTop: `1px solid ${COLORS.border}`,
            bgcolor: "#FFFEFC",
          }}
        >
          <Typography sx={{ fontSize: 11.5, color: COLORS.muted }}>
            {loading
              ? "Fetching support data..."
              : "Live data · Admin API"}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
