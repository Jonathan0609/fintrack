import type { FastifyInstance } from "fastify";
import {
	AccountController,
	AuthController,
	CategoryController,
	TransactionController,
} from "../controllers/index.ts";
import type { DB } from "../db/index.ts";
import {
	AccountRepository,
	CategoryRepository,
	RefreshTokenRepository,
	TransactionRepository,
	UserRepository,
} from "../repositories/index.ts";
import {
	AccountService,
	AuthService,
	CategoryService,
	TransactionService,
} from "../services/index.ts";

export interface Container {
	// Repositories
	userRepository: UserRepository;
	refreshTokenRepository: RefreshTokenRepository;
	accountRepository: AccountRepository;
	categoryRepository: CategoryRepository;
	transactionRepository: TransactionRepository;

	// Services
	authService: AuthService;
	accountService: AccountService;
	categoryService: CategoryService;
	transactionService: TransactionService;

	// Controllers
	authController: AuthController;
	accountController: AccountController;
	categoryController: CategoryController;
	transactionController: TransactionController;
}

export function buildContainer(db: DB, app: FastifyInstance): Container {
	const userRepository = new UserRepository(db);
	const refreshTokenRepository = new RefreshTokenRepository(db);
	const accountRepository = new AccountRepository(db);
	const categoryRepository = new CategoryRepository(db);
	const transactionRepository = new TransactionRepository(db);

	const authService = new AuthService(
		userRepository,
		refreshTokenRepository,
		app.jwt, // jwt satisfies JwtSigner interface
	);

	const accountService = new AccountService(accountRepository);
	const categoryService = new CategoryService(categoryRepository);
	const transactionService = new TransactionService(
		transactionRepository,
		accountRepository,
	);

	// ─── Controllers ──────────────────────────────────────────────────────────

	const authController = new AuthController(authService);
	const accountController = new AccountController(accountService);
	const categoryController = new CategoryController(categoryService);
	const transactionController = new TransactionController(transactionService);

	return {
		userRepository,
		refreshTokenRepository,
		accountRepository,
		categoryRepository,
		transactionRepository,
		authService,
		accountService,
		categoryService,
		transactionService,
		authController,
		accountController,
		categoryController,
		transactionController,
	};
}
