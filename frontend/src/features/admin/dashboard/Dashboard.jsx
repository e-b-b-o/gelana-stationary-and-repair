import { useState, useEffect } from "react";
import adminService from "../adminService";
import { getLowStockProducts } from "../../products/productService";
import Spinner from "../../../ui/Spinner";
import { formatCurrency } from "../../../utils/formatCurrency";
import { getImageUrl } from "../../../utils/getImageUrl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CircleDollarSign,
  ShoppingBag,
  Users,
  Box,
  TriangleAlert,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useLanguage } from "../../../i18n/LanguageContext";

export default function Dashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchDashboard() {
      setIsLoading(true);
      setError(null);
      try {
        const [statsRes, revenueRes, lowStockRes] = await Promise.all([
          adminService.getStats(),
          adminService.getRevenue(),
          getLowStockProducts(),
        ]);
        if (statsRes.status === "success") setStats(statsRes.data);
        if (revenueRes.status === "success") setRevenueData(revenueRes.data);
        if (lowStockRes.status === "success") setLowStock(lowStockRes.data);
      } catch {
        setError(t("admin.failedToLoad"));
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error || t("admin.failedToLoad")}</AlertDescription>
      </Alert>
    );
  }

  const statCards = [
    {
      title: t("admin.totalRevenue"),
      value: formatCurrency(stats.totalRevenue),
      icon: CircleDollarSign,
      highlight: true,
    },
    {
      title: t("admin.totalOrders"),
      value: stats.totalOrders,
      icon: ShoppingBag,
      highlight: false,
    },
    {
      title: t("admin.totalUsers"),
      value: stats.totalCustomers,
      icon: Users,
      highlight: false,
    },
    {
      title: t("admin.totalProducts"),
      value: stats.activeProducts,
      icon: Box,
      highlight: false,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
          {t("admin.dashboard")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("admin.adminPanel")}</p>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {statCards.map((card, index) => (
          <Card
            key={index}
            className={`hover:-translate-y-0.5 hover:shadow-[var(--shadow-editorial-lg)] transition-all duration-300 ${
              card.highlight ? "bg-primary text-primary-foreground border-primary" : ""
            }`}
          >
            <CardContent className="pt-6 flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  card.highlight
                    ? "bg-brand-accent-dark text-white"
                    : "bg-secondary text-primary"
                }`}
              >
                <card.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold uppercase tracking-wider truncate ${
                    card.highlight ? "text-white/70" : "text-muted-foreground"
                  }`}
                >
                  {card.title}
                </p>
                <p
                  className={`text-2xl font-bold tabular-nums mt-0.5 truncate ${
                    card.highlight ? "text-white" : "text-primary"
                  }`}
                >
                  {card.value}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* LOW STOCK ALERTS */}
      {lowStock.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center gap-2.5 border-b border-border bg-secondary/40">
            <TriangleAlert className="w-5 h-5 text-brand-accent-dark" />
            <CardTitle className="text-base sm:text-lg">
              {t("adminExtra.lowStockAlerts")}
            </CardTitle>
            <Badge variant="accent" className="ml-auto">
              {lowStock.length}{" "}
              {lowStock.length > 1
                ? t("products.products")
                : t("products.product")}
            </Badge>
          </CardHeader>
          <ul className="divide-y divide-border">
            {lowStock.map((product) => (
              <li
                key={product.id}
                className="flex items-center gap-3.5 px-6 py-3.5 hover:bg-secondary/35 transition-colors"
              >
                <img
                  src={getImageUrl(product.image, 200)}
                  alt={product.name}
                  className="w-10 h-10 rounded-xl object-cover border border-border bg-secondary"
                />
                <div className="min-w-0">
                  <p className="font-bold text-primary text-sm truncate">
                    {product.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {product.category}
                  </p>
                </div>
                <Badge
                  variant={product.stock === 0 ? "destructive" : "warning"}
                  className="ml-auto"
                >
                  {product.stock === 0
                    ? t("products.outOfStock")
                    : `${product.stock} ${t("common.available")}`}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* REVENUE CHART */}
      <Card>
        <CardHeader className="border-b border-border bg-secondary/35">
          <CardTitle className="text-base sm:text-lg">
            {t("adminExtra.revenueOverTime")}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="h-64 sm:h-80 lg:h-96 w-full -ml-2 sm:ml-0">
            {revenueData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                {t("adminExtra.noRevenueData")}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={revenueData}
                  margin={{
                    top: 10,
                    right: 24,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="colorRevenue"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#ff5a36" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#ff5a36" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e4e3de"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#5c5c58" }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#5c5c58" }}
                    tickFormatter={(value) => `ETB ${value}`}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(value),
                      t("adminExtra.revenue"),
                    ]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e4e3de",
                      boxShadow: "0 12px 24px -10px rgba(34,34,34,0.14)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#222222"
                    strokeWidth={2.5}
                    activeDot={{ r: 5, fill: "#ff5a36", stroke: "#ffffff", strokeWidth: 2 }}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
