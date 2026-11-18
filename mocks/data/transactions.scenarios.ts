
const baseTransaction = {
  id: "mock-transaction-001",
  uuid: "11111111-1111-4111-8111-111111111111",
  source: "mock-source",
  senderName: "Alice Tester",
  receiverName: "Bob Tester",
  senderAvatar:
    "https://api.dicebear.com/9.x/pixel-art/svg?seed=Alice",
  receiverAvatar:
    "https://api.dicebear.com/9.x/pixel-art/svg?seed=Bob",
  senderId: "mock-sender-001",
  receiverId: "mock-receiver-001",
  amount: 2500,
  description: "Playwright Test Payment",
  privacyLevel: "public",
  balanceAtCompletion: 50000,
  status: "complete",
  requestStatus: "",
  requestResolvedAt: "2024-03-01T10:00:00.000Z",
  createdAt: "2024-03-01T10:00:00.000Z",
  modifiedAt: "2024-03-01T10:00:00.000Z",
  likes: [],
  comments: [],
};

function createTransaction(
  overrides: Partial<typeof baseTransaction> = {}
) {
  return {
    ...baseTransaction,
    ...overrides,
  };
}

function createResponse(transactions: typeof baseTransaction[]) {
  return {
    pageData: {
      page: 1,
      limit: 10,
      hasNextPages: false,
      totalPages: 1,
    },
    results: transactions,
  };
}

export const transactionScenarios = [
  {
    name: "completed transaction",
    transactions: [
      createTransaction({
        id: "mock-complete-001",
        description: "Completed Playwright Payment",
        status: "complete",
      }),
    ],
  },
  {
    name: "pending transaction",
    transactions: [
      createTransaction({
        id: "mock-pending-001",
        description: "Pending Playwright Payment",
        status: "pending",
      }),
    ],
  },
  {
    name: "multiple transactions",
    transactions: [
      createTransaction({
        id: "mock-multi-001",
        description: "Playwright Payment One",
      }),
      createTransaction({
        id: "mock-multi-002",
        description: "Playwright Payment Two",
        amount: 5000,
      }),
      createTransaction({
        id: "mock-multi-003",
        description: "Playwright Payment Three",
        amount: 7500,
      }),
    ],
  },
].map((scenario) => ({
  ...scenario,
  response: createResponse(scenario.transactions),
}));
