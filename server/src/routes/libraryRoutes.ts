// server/src/routes/libraryRoutes.ts
import { Router } from "express";
import { protect, authorize } from "../middlewares/authMiddleware";
import {
  getBooks, createBook, updateBook, deleteBook,
  issueBook, returnBook, setFine, getIssues, getOverdueReport,
  getMyIssues
} from "../controllers/libraryController";

const router = Router();

router.get("/books", protect, authorize("LIBRARIAN", "ADMIN", "SUPERADMIN"), getBooks);
router.post("/books", protect, authorize("LIBRARIAN", "ADMIN", "SUPERADMIN"), createBook);
router.put("/books/:id", protect, authorize("LIBRARIAN", "ADMIN", "SUPERADMIN"), updateBook);
router.delete("/books/:id", protect, authorize("LIBRARIAN", "ADMIN", "SUPERADMIN"), deleteBook);

router.post("/issues", protect, authorize("LIBRARIAN", "ADMIN", "SUPERADMIN"), issueBook);
router.put("/issues/:id/return", protect, authorize("LIBRARIAN", "ADMIN", "SUPERADMIN"), returnBook);
router.put("/issues/:id/fine", protect, authorize("LIBRARIAN", "ADMIN", "SUPERADMIN"), setFine);
router.get("/issues", protect, authorize("LIBRARIAN", "ADMIN", "SUPERADMIN"), getIssues);

router.get("/reports/overdue", protect, authorize("LIBRARIAN", "ADMIN", "SUPERADMIN"), getOverdueReport);

router.get("/my-issues", protect, getMyIssues);

export default router;
