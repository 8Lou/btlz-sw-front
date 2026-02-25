export interface MonthlyPlanningRow {
  nm_id: number;
  product_image_url?: string;
  product_title?: string;
  product_description?: string;
  avg_price: number;
  days_in_stock: number;
  checklist_orders_sum: number;
  checklist_orders_count: number;
  checklist_buyouts_sum: number;
  checklist_buyouts_count: number;
  orders_ext_perc: number;
  adv_sum_auto_search: number;
  stocks_fbo: number;
  stocks_fbs: number;
  remains_required: number;
  remains_to_delivery: number;
  buyout_percent: number;
  sebes_rub: number;
  markirovka_rub: number;
  perc_mp: number;
  acquiring_perc: number;
  tax_total_perc: number;
  delivery_mp_with_buyout_rub: number;
  hranenie_rub: number;
  spp: number;
  additional_costs: number;
  priemka_rub: number;
  orders_sum_fact: number;
  adv_sum_fact: number;
  drr_fact: number;
  promo_total_cost_fact: number;
  orders_ext_perc_fact: number;
  orders_without_promos_fact: number;
  profit_with_adv_fact: number;

  abc_category: string;
  vendor_code?: string;
  strategy: string;
  from_season_plan: boolean;
  main_cluster: string | null;
  /** Cluster options: from API as top-level or per-row (clusters or cluster_options) */
  clusters?: string[];
  cluster_options?: string[];
  plan_type: string;
  market_period_1: number | null;
  market_period_2: number | null;
  forecast_market_percent: number | null;
  forecast_days_available: number | null;

  orders_without_external: number;
  forecast_plan_month: number | null;
  plan_month: number;
  plan_month_w1: number;
  plan_month_w2: number;
  plan_month_w3: number;
  plan_month_w4: number;
  plan_month_w5: number;

  orders_sum: number;
  orders_sum_dynamics_percent: number | null;
  orders_count: number;
  buyouts_sum: number;
  buyouts_count: number;
  adv_sum: number;

  orders_sum_w1: number;
  orders_sum_w2: number;
  orders_sum_w3: number;
  orders_sum_w4: number;
  orders_sum_w5: number;
  orders_count_w1: number;
  orders_count_w2: number;
  orders_count_w3: number;
  orders_count_w4: number;
  orders_count_w5: number;
  buyouts_sum_w1: number;
  buyouts_sum_w2: number;
  buyouts_sum_w3: number;
  buyouts_sum_w4: number;
  buyouts_sum_w5: number;
  buyouts_count_w1: number;
  buyouts_count_w2: number;
  buyouts_count_w3: number;
  buyouts_count_w4: number;
  buyouts_count_w5: number;

  drr_w1: number | null;
  drr_w2: number | null;
  drr_w3: number | null;
  drr_w4: number | null;
  drr_w5: number | null;
  drr_month: number | null;
  drr_prev_w1: number | null;
  drr_prev_w2: number | null;
  drr_prev_w3: number | null;
  drr_prev_w4: number | null;
  drr_prev_w5: number | null;
  drr_from_orders_percent: number;
  drr_from_buyouts_percent: number;

  // DRR mock
  drr_rub: number | null;
  drr_orders: number | null;
  drr_buyouts: number | null;

  search_positions?: number[];
  profit_plan_sum: number | null;
  profit_plan_margin_percent: number | null;
  profit_plan_roi_percent: number | null;
  middle_bill: number | null;
  percent_buyout: number | null;
  expenses_for_rk: number | null;

  buyout_before_drr?: number | null;
  buyout_after_drr?: number | null;

  is_agreed: boolean;
  is_plan_completed: boolean;
  is_detailed_by_weeks: boolean;
  profit_calculation_agreed?: boolean;
  plan_completion_percent?: number;
}