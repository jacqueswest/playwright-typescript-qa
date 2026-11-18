
export interface TransactionPageData {
  page: number;
  limit: number;
  hasNextPages: boolean;
  totalPages: number;
}

export interface TransactionListResponse {
  pageData: TransactionPageData;
  results: unknown[];
}

export const emptyTransactionsResponse: TransactionListResponse = {
  pageData: {
    page: 1,
    limit: 10,
    hasNextPages: false,
    totalPages: 0,
  },
  results: [],
};
