
import { useEffect, useMemo, useState } from "react";

import {
  AccountBalanceWalletRounded,
  CheckCircleRounded,
  CloseRounded,
  CurrencyRupeeRounded,
  ErrorOutlineRounded,
  ReceiptLongRounded,
  SearchRounded,
  VisibilityRounded,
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
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material";

import { getAdminTransactions } from "../../api/transactionsApi";

const ITEMS_PER_PAGE = 10;

const colors = {
  ink: "#29231E",
  muted: "#887767",
  border: "#E9DCCF",
  gold: "#E6A23C",
  cream: "#F8F3ED",
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatLabel = (value) => {
  if (!value) return "—";

  return value.charAt(0).toUpperCase() + value.slice(1);
};

function StatusChip({ label }) {
  const styles = {
    Paid: { bg: "#E4F4EC", color: "#18794E" },
    Pending: { bg: "#FFF1D6", color: "#9A6509" },
    Refunded: { bg: "#EAF0FA", color: "#42649A" },
  };

  const style = styles[label] || {
    bg: "#F2EEE8",
    color: "#786B5C",
  };

  return (
    <Chip
      label={label}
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

function SummaryCard({ label, value, icon: Icon, color, bg, note }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.5,
        minWidth: 0,
        border: `1px solid ${colors.border}`,
        borderRadius: "12px",
        bgcolor: "#FFFFFF",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box
          sx={{
            width: 34,
            height: 34,
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            borderRadius: "9px",
            bgcolor: bg,
            color,
          }}
        >
          <Icon sx={{ fontSize: 19 }} />
        </Box>

        <Typography
          sx={{
            minWidth: 0,
            flex: 1,
            fontSize: 11,
            lineHeight: 1.4,
            color: colors.muted,
            fontWeight: 600,
          }}
        >
          {label}
        </Typography>
      </Box>

      <Typography
        sx={{
          mt: 1,
          fontSize: { xs: 19, md: 22 },
          fontWeight: 800,
          lineHeight: 1.25,
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </Typography>

      <Typography sx={{ mt: 0.4, fontSize: 10.5, color: colors.muted }}>
        {note}
      </Typography>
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
        pb: 1.1,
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
        {value}
      </Typography>
    </Box>
  );
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [totalTransactions, setTotalTransactions] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let isMounted = true;

    const fetchTransactions = async () => {
      try {
        setLoading(true);

        const data = await getAdminTransactions();

        if (!isMounted) return;

        setTransactions(data.orders || []);
        setTotalTransactions(data.total ?? data.orders?.length ?? 0);
        setError("");
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load transactions.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchTransactions();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const merchant = transaction.merchantId || {};

      const matchesSearch =
        !query ||
        [
          transaction._id,
          transaction.tokenNumber,
          merchant.name,
          merchant._id,
          merchant.city,
          transaction.customerName,
          transaction.customerPhone,
          transaction.razorpayOrderId,
          transaction.razorpayPaymentId,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      const paymentStatus = formatLabel(transaction.paymentStatus);

      const matchesStatus =
        statusFilter === "All" || paymentStatus === statusFilter;

      const paymentMode = formatLabel(transaction.payMode);

      const matchesMethod =
        methodFilter === "All" || paymentMode === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [transactions, search, statusFilter, methodFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE)
  );

  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

    return filteredTransactions.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
  }, [filteredTransactions, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, methodFilter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Summary card calculations: independent of pagination.
  const summaryTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesStatus =
        statusFilter === "All" ||
        formatLabel(transaction.paymentStatus) === statusFilter;

      const matchesMethod =
        methodFilter === "All" ||
        formatLabel(transaction.payMode) === methodFilter;

      return matchesStatus && matchesMethod;
    });
  }, [transactions, statusFilter, methodFilter]);

  const paidCount = summaryTransactions.filter(
    (transaction) => transaction.paymentStatus === "paid"
  ).length;

  const pendingCount = summaryTransactions.filter(
    (transaction) => transaction.paymentStatus === "pending"
  ).length;

  const refundedCount = summaryTransactions.filter(
    (transaction) => transaction.paymentStatus === "refunded"
  ).length;

  const totalRevenue = summaryTransactions
    .filter((transaction) => transaction.paymentStatus === "paid")
    .reduce(
      (total, transaction) => total + (Number(transaction.total) || 0),
      0
    );

  const selectedStatusCount =
    statusFilter === "Paid"
      ? paidCount
      : statusFilter === "Pending"
        ? pendingCount
        : statusFilter === "Refunded"
          ? refundedCount
          : paidCount;

  const otherStatusCount =
    statusFilter === "All"
      ? pendingCount
      : summaryTransactions.length - selectedStatusCount;

  const successfulCardLabel =
    statusFilter === "All"
      ? "Successful payments"
      : `${statusFilter} payments`;

  const successfulCardNote =
    statusFilter === "All"
      ? "Orders with paid payment status"
      : `Orders matching ${statusFilter.toLowerCase()} status`;

  const otherCardLabel =
    statusFilter === "All" ? "Pending payments" : "Other payments";

  const otherCardNote =
    statusFilter === "All"
      ? `${refundedCount} refunded payments`
      : "Other payment statuses in selected results";

  const startRecord =
    filteredTransactions.length === 0
      ? 0
      : (currentPage - 1) * ITEMS_PER_PAGE + 1;

  const endRecord = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredTransactions.length
  );

  return (
    <Box sx={{ minWidth: 0, color: colors.ink }}>
      {error && (
        <Typography
          sx={{
            color: "#D32F2F",
            fontSize: 11,
            mb: 1,
          }}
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
          gap: 1.2,
          mb: 1.6,
        }}
      >
        <SummaryCard
          label="Total transactions"
          value={totalTransactions}
          note="Total orders recorded by the API"
          icon={ReceiptLongRounded}
          color="#765239"
          bg="#F4E8DC"
        />

        <SummaryCard
          label="Successful revenue"
          value={formatCurrency(totalRevenue)}
          note="Total amount from paid orders"
          icon={CurrencyRupeeRounded}
          color="#18794E"
          bg="#E4F4EC"
        />

        <SummaryCard
          label={successfulCardLabel}
          value={selectedStatusCount}
          note={successfulCardNote}
          icon={CheckCircleRounded}
          color="#42649A"
          bg="#EAF0FA"
        />

        <SummaryCard
          label={otherCardLabel}
          value={otherStatusCount}
          note={otherCardNote}
          icon={ErrorOutlineRounded}
          color="#B93832"
          bg="#FCE8E6"
        />
      </Box>

      {/* Transactions table */}
      <Paper
        elevation={0}
        sx={{
          border: `1px solid ${colors.border}`,
          borderRadius: "13px",
          bgcolor: "#FFFFFF",
          overflow: "hidden",
        }}
      >
        {/* Table heading and filters */}
        <Box
          sx={{
            p: 1.5,
            display: "flex",
            alignItems: { xs: "stretch", lg: "center" },
            justifyContent: "space-between",
            flexDirection: { xs: "column", lg: "row" },
            gap: 1.2,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: 14, fontWeight: 800 }}>
              Platform transactions
            </Typography>

            <Typography sx={{ mt: 0.25, fontSize: 11, color: colors.muted }}>
              {filteredTransactions.length} of {transactions.length} transactions shown
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 0.8,
            }}
          >
            <TextField
              size="small"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search transactions..."
              sx={{
                width: { xs: "100%", sm: 210 },
                "& .MuiOutlinedInput-root": {
                  height: 36,
                  borderRadius: "9px",
                  fontSize: 12,
                  bgcolor: "#FCFAF7",
                },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.border,
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <SearchRounded
                      sx={{ mr: 0.8, color: colors.muted, fontSize: 19 }}
                    />
                  ),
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
              {["All", "Paid", "Pending", "Refunded"].map((status) => (
                <MenuItem key={status} value={status} sx={{ fontSize: 12 }}>
                  {status === "All" ? "All statuses" : status}
                </MenuItem>
              ))}
            </Select>

            <Select
              size="small"
              value={methodFilter}
              onChange={(event) => setMethodFilter(event.target.value)}
              sx={{
                height: 36,
                minWidth: 125,
                borderRadius: "9px",
                fontSize: 12,
                bgcolor: "#FCFAF7",
              }}
            >
              {["All", "Cash", "Digital"].map((method) => (
                <MenuItem key={method} value={method} sx={{ fontSize: 12 }}>
                  {method === "All" ? "All methods" : method}
                </MenuItem>
              ))}
            </Select>
          </Box>
        </Box>

        <Divider sx={{ borderColor: colors.border }} />

        {/* Responsive table */}
        <Box sx={{ width: "100%", overflowX: "auto" }}>
          <Box sx={{ minWidth: 900 }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "minmax(205px, 1.5fr) minmax(145px, 1fr) 100px 110px 105px 95px 42px",
                alignItems: "center",
                gap: 1,
                px: 1.8,
                py: 1.15,
                bgcolor: "#F8F4EF",
                borderBottom: `1px solid ${colors.border}`,
              }}
            >
              {[
                "Transaction",
                "Merchant",
                "Amount",
                "Method",
                "Payment",
                "Date",
                "",
              ].map((heading, index) => (
                <Typography
                  key={`${heading}-${index}`}
                  sx={{
                    fontSize: 10,
                    fontWeight: 800,
                    color: colors.muted,
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    whiteSpace: "nowrap",
                  }}
                >
                  {heading}
                </Typography>
              ))}
            </Box>

            {loading ? (
              <Box sx={{ py: 5, textAlign: "center" }}>
                <Typography sx={{ fontSize: 12, color: colors.muted }}>
                  Loading transactions...
                </Typography>
              </Box>
            ) : paginatedTransactions.length === 0 ? (
              <Box sx={{ py: 5, textAlign: "center" }}>
                <SearchRounded sx={{ color: "#B7A594", fontSize: 27 }} />

                <Typography sx={{ mt: 0.8, fontSize: 13, fontWeight: 700 }}>
                  No transactions found
                </Typography>

                <Typography sx={{ mt: 0.3, fontSize: 11, color: colors.muted }}>
                  Try changing your search or filters.
                </Typography>
              </Box>
            ) : (
              paginatedTransactions.map((transaction, index) => {
                const merchant = transaction.merchantId || {};
                const merchantName = merchant.name || "Unknown merchant";
                const merchantId = merchant._id || "—";
                const paymentStatus = formatLabel(transaction.paymentStatus);
                const paymentMode = formatLabel(transaction.payMode);

                return (
                  <Box
                    key={transaction._id}
                    sx={{
                      display: "grid",
                      gridTemplateColumns:
                        "minmax(205px, 1.5fr) minmax(145px, 1fr) 100px 110px 105px 95px 42px",
                      alignItems: "center",
                      gap: 1,
                      px: 1.8,
                      py: 1.25,
                      borderBottom:
                        index === paginatedTransactions.length - 1
                          ? 0
                          : "1px solid #F0E7DE",
                      "&:hover": { bgcolor: "#FCFAF7" },
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: 11.5,
                          fontWeight: 750,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {transaction._id}
                      </Typography>

                      <Typography sx={{ mt: 0.25, fontSize: 10, color: colors.muted }}>
                        Order: {transaction.tokenNumber || "—"}
                      </Typography>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, minWidth: 0 }}>
                      <Avatar
                        sx={{
                          width: 29,
                          height: 29,
                          bgcolor: "#F4E8DC",
                          color: "#765239",
                          fontSize: 10,
                          fontWeight: 800,
                        }}
                      >
                        {merchantName
                          .split(" ")
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join("")}
                      </Avatar>

                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{
                            fontSize: 11,
                            fontWeight: 650,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {merchantName}
                        </Typography>

                        <Typography sx={{ mt: 0.2, fontSize: 9.5, color: colors.muted }}>
                          {merchantId}
                        </Typography>
                      </Box>
                    </Box>

                    <Typography sx={{ fontSize: 11.5, fontWeight: 750 }}>
                      {formatCurrency(transaction.total)}
                    </Typography>

                    <Typography sx={{ fontSize: 11, color: "#65584C" }}>
                      {paymentMode}
                    </Typography>

                    <StatusChip label={paymentStatus} />

                    <Box>
                      <Typography sx={{ fontSize: 10.5, color: colors.ink }}>
                        {formatDate(transaction.createdAt)}
                      </Typography>

                      <Typography sx={{ mt: 0.2, fontSize: 9.5, color: colors.muted }}>
                        {formatTime(transaction.createdAt)}
                      </Typography>
                    </Box>

                    <Button
                      size="small"
                      aria-label={`View ${transaction._id}`}
                      onClick={() => setSelectedTransaction(transaction)}
                      sx={{
                        minWidth: 32,
                        width: 32,
                        height: 32,
                        p: 0,
                        color: colors.muted,
                      }}
                    >
                      <VisibilityRounded sx={{ fontSize: 17 }} />
                    </Button>
                  </Box>
                );
              })
            )}
          </Box>
        </Box>

        {/* Pagination */}
        {!loading && filteredTransactions.length > 0 && (
          <Box
            sx={{
              px: 1.8,
              py: 1.1,
              borderTop: `1px solid ${colors.border}`,
              bgcolor: "#FCFAF7",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            <Typography sx={{ fontSize: 10.5, color: colors.muted }}>
              Showing {startRecord}–{endRecord} of {filteredTransactions.length} loaded records
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Button
                size="small"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                sx={{
                  minWidth: 0,
                  px: 1.2,
                  color: colors.muted,
                  fontSize: 11,
                  textTransform: "none",
                }}
              >
                Previous
              </Button>

              {Array.from({ length: totalPages }, (_, index) => index + 1)
                .filter(
                  (page) =>
                    page === 1 ||
                    page === totalPages ||
                    Math.abs(page - currentPage) <= 1
                )
                .map((page, index, pages) => (
                  <Box key={page} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    {index > 0 && pages[index - 1] !== page - 1 && (
                      <Typography sx={{ fontSize: 11, color: colors.muted }}>
                        ...
                      </Typography>
                    )}

                    <Button
                      size="small"
                      onClick={() => setCurrentPage(page)}
                      sx={{
                        minWidth: 30,
                        width: 30,
                        height: 30,
                        p: 0,
                        borderRadius: "7px",
                        fontSize: 11,
                        color: currentPage === page ? "#FFFFFF" : colors.muted,
                        bgcolor: currentPage === page ? "#765239" : "transparent",
                        "&:hover": {
                          bgcolor: currentPage === page ? "#765239" : "#F4E8DC",
                        },
                      }}
                    >
                      {page}
                    </Button>
                  </Box>
                ))}

              <Button
                size="small"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                sx={{
                  minWidth: 0,
                  px: 1.2,
                  color: colors.muted,
                  fontSize: 11,
                  textTransform: "none",
                }}
              >
                Next
              </Button>
            </Box>
          </Box>
        )}

        {/* Footer */}
        <Box
          sx={{
            px: 1.8,
            py: 1.1,
            borderTop: `1px solid ${colors.border}`,
            bgcolor: "#FCFAF7",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Typography sx={{ fontSize: 10.5, color: colors.muted }}>
            Live data · Admin API
          </Typography>

          <Typography sx={{ fontSize: 10.5, color: colors.muted }}>
            Showing {paginatedTransactions.length} records on this page
          </Typography>
        </Box>
      </Paper>

      {/* Transaction details dialog */}
      <Dialog
        open={Boolean(selectedTransaction)}
        onClose={() => setSelectedTransaction(null)}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: "15px",
            border: `1px solid ${colors.border}`,
          },
        }}
      >
        {selectedTransaction && (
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
              Transaction details

              <Box sx={{ flex: 1 }} />

              <Button
                size="small"
                onClick={() => setSelectedTransaction(null)}
                sx={{ minWidth: 0, color: colors.muted }}
                aria-label="Close transaction details"
              >
                <CloseRounded />
              </Button>
            </DialogTitle>

            <DialogContent dividers sx={{ p: 2.2 }}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.6 }}>
                <Box
                  sx={{
                    p: 1.5,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.2,
                    bgcolor: "#FBF8F3",
                    borderRadius: "12px",
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <Avatar
                    sx={{
                      width: 44,
                      height: 44,
                      bgcolor: "#F4E8DC",
                      color: "#765239",
                    }}
                  >
                    <AccountBalanceWalletRounded />
                  </Avatar>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: 11, color: colors.muted }}>
                      Transaction amount
                    </Typography>

                    <Typography sx={{ mt: 0.2, fontSize: 23, fontWeight: 800 }}>
                      {formatCurrency(selectedTransaction.total)}
                    </Typography>
                  </Box>

                  <StatusChip
                    label={formatLabel(selectedTransaction.paymentStatus)}
                  />
                </Box>

                <DetailRow label="Transaction ID" value={selectedTransaction._id} />
                <DetailRow label="Order token" value={selectedTransaction.tokenNumber} />
                <DetailRow label="Merchant" value={selectedTransaction.merchantId?.name} />
                <DetailRow label="Merchant ID" value={selectedTransaction.merchantId?._id} />
                <DetailRow label="Merchant city" value={selectedTransaction.merchantId?.city} />
                <DetailRow label="Customer name" value={selectedTransaction.customerName} />
                <DetailRow label="Customer phone" value={selectedTransaction.customerPhone} />
                <DetailRow label="Table" value={selectedTransaction.tableId} />
                <DetailRow label="Payment method" value={formatLabel(selectedTransaction.payMode)} />
                <DetailRow label="Payment status" value={formatLabel(selectedTransaction.paymentStatus)} />
                <DetailRow label="Order status" value={formatLabel(selectedTransaction.status)} />
                <DetailRow label="Subtotal" value={formatCurrency(selectedTransaction.subtotal)} />
                <DetailRow label="Discount" value={formatCurrency(selectedTransaction.discountAmount)} />
                <DetailRow label="Total" value={formatCurrency(selectedTransaction.total)} />
                <DetailRow label="Coupon code" value={selectedTransaction.couponCode} />
                <DetailRow label="Razorpay order ID" value={selectedTransaction.razorpayOrderId} />
                <DetailRow label="Razorpay payment ID" value={selectedTransaction.razorpayPaymentId} />
                <DetailRow
                  label="Transaction date"
                  value={`${formatDate(selectedTransaction.createdAt)}, ${formatTime(selectedTransaction.createdAt)}`}
                />
                <DetailRow label="Notes" value={selectedTransaction.notes} />

                {selectedTransaction.items?.length > 0 && (
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 750, mb: 1 }}>
                      Order items
                    </Typography>

                    {selectedTransaction.items.map((item) => (
                      <Box
                        key={item._id}
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 2,
                          py: 0.7,
                          borderBottom: "1px solid #F0E7DE",
                        }}
                      >
                        <Typography sx={{ fontSize: 11, color: colors.muted }}>
                          {item.name} × {item.quantity}
                        </Typography>

                        <Typography sx={{ fontSize: 11, fontWeight: 650 }}>
                          {formatCurrency(
                            Number(item.price) * Number(item.quantity)
                          )}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
}
