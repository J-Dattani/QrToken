
import { useEffect, useMemo, useState } from "react";
import {
  AccountBalanceWalletRounded,
  CreditCardRounded,
  DescriptionRounded,
  TrendingUpRounded,
} from "@mui/icons-material";
import {
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Select,
  MenuItem,
  FormControl,
  CircularProgress,
} from "@mui/material";

import {
  getAdminMerchants,
  updateMerchantPlan,
} from "../../api/merchantsApi";

const COLORS = {
  background: "#F8F3ED",
  paper: "#FFFFFF",
  text: "#2D1F18",
  muted: "#887767",
  primary: "#6F4E37",
  gold: "#E6A23C",
  border: "#E9DCCF",
};

const plans = [
  {
    name: "Free",
    value: "free",
    price: "₹0/mo",
    icon: <AccountBalanceWalletRounded />,
    color: "#9A6B2F",
  },
  {
    name: "Starter",
    value: "starter",
    price: "₹499/mo",
    icon: <CreditCardRounded />,
    color: "#278477",
  },
  {
    name: "Growth",
    value: "growth",
    price: "₹1,499/mo",
    icon: <TrendingUpRounded />,
    color: "#5377B9",
  },
  {
    name: "Pro",
    value: "pro",
    price: "₹2,999/mo",
    icon: <TrendingUpRounded />,
    color: "#7652A5",
  },
];

const planColors = {
  Free: { bg: "#EDE5D5", color: "#765A3D" },
  Starter: { bg: "#DDF0EA", color: "#167C70" },
  Growth: { bg: "#E6EDFC", color: "#4265A6" },
  Pro: { bg: "#EFE5FA", color: "#7652A5" },
};

const normalizePlan = (plan) => {
  const value = String(plan || "").toLowerCase();

  if (value === "free") return "Free";
  if (value === "starter") return "Starter";
  if (value === "growth") return "Growth";
  if (value === "pro") return "Pro";

  return plan ? String(plan) : "Not assigned";
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  });
};

function PlanCard({ plan, count }) {
  return (
    <Box
      sx={{
        position: "relative",
        minWidth: 0,
        overflow: "hidden",
        border: `1px solid ${COLORS.border}`,
        borderRadius: "13px",
        bgcolor: COLORS.paper,
        p: 2.1,
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          bgcolor: COLORS.gold,
        },
      }}
    >
      <Typography
        sx={{
          fontSize: 12,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: 0.35,
          color: COLORS.text,
        }}
      >
        {plan.name}
      </Typography>

      <Typography
        sx={{
          mt: 1.1,
          fontSize: 28,
          fontWeight: 800,
          color: COLORS.text,
          lineHeight: 1.2,
        }}
      >
        {count}
      </Typography>

      <Typography sx={{ mt: 1, fontSize: 12.5, color: COLORS.muted }}>
        {count === 1 ? "Merchant" : "Merchants"} on this plan
      </Typography>

      <Typography sx={{ mt: 0.5, fontSize: 11, color: COLORS.muted }}>
        {plan.price}
      </Typography>
    </Box>
  );
}

export default function SubscriptionsPage() {
  const [merchants, setMerchants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchMerchants = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminMerchants();

      setMerchants(
        Array.isArray(response?.merchants) ? response.merchants : []
      );
    } catch (err) {
      setError(err.message || "Failed to load merchant subscriptions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMerchants();
  }, []);

  const handlePlanChange = async (merchantId, newPlan) => {
    try {
      setUpdatingId(merchantId);
      setError("");
      setSuccess("");

      await updateMerchantPlan(merchantId, newPlan);

      setSuccess("Merchant subscription plan updated successfully.");

      await fetchMerchants();
    } catch (err) {
      setError(err.message || "Failed to update subscription plan.");
    } finally {
      setUpdatingId(null);
    }
  };

  const planCounts = useMemo(() => {
    return merchants.reduce(
      (counts, merchant) => {
        const plan = normalizePlan(merchant.plan);

        if (Object.prototype.hasOwnProperty.call(counts, plan)) {
          counts[plan] += 1;
        }

        return counts;
      },
      { Free: 0, Starter: 0, Growth: 0, Pro: 0 }
    );
  }, [merchants]);

  return (
    <Box sx={{ width: "100%", minWidth: 0, color: COLORS.text }}>
      {/* Plan summary cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(4, minmax(0, 1fr))",
          },
          gap: 1.5,
          mb: 2.2,
        }}
      >
        {plans.map((plan) => (
          <PlanCard
            key={plan.name}
            plan={plan}
            count={planCounts[plan.name] || 0}
          />
        ))}
      </Box>

      {/* Merchant plans table */}
      <Box
        sx={{
          border: `1px solid ${COLORS.border}`,
          borderRadius: "13px",
          backgroundColor: COLORS.paper,
          overflow: "hidden",
        }}
      >
        <Box sx={{ px: 2.8, pt: 2.5, pb: 1.2 }}>
          <Typography sx={{ fontSize: 16, fontWeight: 800 }}>
            Merchant Plans
          </Typography>

          <Typography sx={{ mt: 0.4, fontSize: 12, color: COLORS.muted }}>
            View and update subscription plans assigned to merchants.
          </Typography>
        </Box>

        {error && (
          <Box sx={{ px: 2.8, py: 1 }}>
            <Typography sx={{ fontSize: 12.5, color: "#C62828" }}>
              {error}
            </Typography>
          </Box>
        )}

        {success && (
          <Box sx={{ px: 2.8, py: 1 }}>
            <Typography sx={{ fontSize: 12.5, color: "#27805E" }}>
              {success}
            </Typography>
          </Box>
        )}

        <TableContainer sx={{ overflowX: "auto" }}>
          <Table
            size="small"
            sx={{
              minWidth: 800,
              "& .MuiTableCell-root": {
                borderBottom: `1px solid #F0E5DB`,
                px: 2.5,
              },
            }}
          >
            <TableHead>
              <TableRow
                sx={{
                  "& .MuiTableCell-root": {
                    py: 1.5,
                    fontSize: 11.5,
                    fontWeight: 800,
                    color: COLORS.muted,
                    whiteSpace: "nowrap",
                    bgcolor: "#FFFFFF",
                  },
                }}
              >
                <TableCell sx={{ width: "32%" }}>MERCHANT</TableCell>
                <TableCell>CURRENT PLAN</TableCell>
                <TableCell>CHANGE PLAN</TableCell>
                <TableCell>CITY</TableCell>
                <TableCell>JOINED</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                    <Typography sx={{ fontSize: 13, color: COLORS.muted }}>
                      Loading merchant subscriptions...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                <>
                  {merchants.map((merchant) => {
                    const currentPlan = normalizePlan(merchant.plan);
                    const currentPlanStyle =
                      planColors[currentPlan] || {
                        bg: "#F0E5DB",
                        color: "#765A3D",
                      };

                    return (
                      <TableRow
                        key={merchant._id}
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
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: 700,
                              color: COLORS.text,
                            }}
                          >
                            {merchant.name || "Unnamed merchant"}
                          </Typography>

                          <Typography
                            sx={{
                              mt: 0.45,
                              fontSize: 12,
                              color: COLORS.muted,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {merchant.slug || merchant._id}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={currentPlan}
                            size="small"
                            sx={{
                              height: 25,
                              borderRadius: "7px",
                              bgcolor: currentPlanStyle.bg,
                              color: currentPlanStyle.color,
                              fontSize: 12,
                              fontWeight: 700,
                              "& .MuiChip-label": { px: 1.3 },
                            }}
                          />
                        </TableCell>

                        <TableCell>
                          <FormControl size="small" sx={{ minWidth: 125 }}>
                            <Select
                              value={String(merchant.plan || "free").toLowerCase()}
                              disabled={updatingId === merchant._id}
                              onChange={(event) =>
                                handlePlanChange(
                                  merchant._id,
                                  event.target.value
                                )
                              }
                              sx={{
                                fontSize: 12,
                                borderRadius: "8px",
                                bgcolor: "#FCFAF7",
                              }}
                            >
                              {plans.map((plan) => (
                                <MenuItem
                                  key={plan.value}
                                  value={plan.value}
                                  sx={{ fontSize: 12 }}
                                >
                                  {plan.name} – {plan.price}
                                </MenuItem>
                              ))}
                            </Select>
                            {updatingId === merchant._id && (
                              <CircularProgress
                                size={15}
                                sx={{ position: "absolute", right: 28 }}
                              />
                            )}
                          </FormControl>
                        </TableCell>

                        <TableCell>
                          <Typography
                            sx={{
                              fontSize: 12.5,
                              color: "#6F5543",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {merchant.city || "—"}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography
                            sx={{
                              fontSize: 12.5,
                              color: "#6F5543",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatDate(merchant.createdAt)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })}

                  {merchants.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                        <DescriptionRounded
                          sx={{ fontSize: 36, color: "#B8A28E", mb: 1 }}
                        />
                        <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                          No merchant subscriptions available
                        </Typography>
                        <Typography
                          sx={{ mt: 0.5, fontSize: 12, color: COLORS.muted }}
                        >
                          Merchant subscription records will appear here.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Box
          sx={{
            px: 2.8,
            py: 1.5,
            borderTop: `1px solid ${COLORS.border}`,
            bgcolor: "#FFFEFC",
          }}
        >
          <Typography sx={{ fontSize: 11.5, color: COLORS.muted }}>
            {loading
              ? "Fetching subscription data..."
              : `Showing ${merchants.length} merchant${
                  merchants.length === 1 ? "" : "s"
                } · Live data from the Admin API.`}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
