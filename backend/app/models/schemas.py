from pydantic import BaseModel, Field


class TransactionOut(BaseModel):
    id: str
    date: str
    time: str
    amount: float
    paymentMethod: str
    category: str
    productQuantity: int
    cashRegister: str
    result: str
    anomalyScore: float
    reviewStatus: str = "Pendiente"
    dbId: str | None = None


class AnalysisSummary(BaseModel):
    fileName: str
    total: int
    normal: int
    anomalous: int
    anomalyRate: float
    contamination: float
    model: str = "Isolation Forest"
    notice: str
    featuresUsed: list[str] = Field(default_factory=list)
    persisted: bool = False


class AnalysisResponse(AnalysisSummary):
    transactions: list[TransactionOut]


class ReviewUpdate(BaseModel):
    reviewStatus: str
    reviewedBy: str | None = None


class LoginRequest(BaseModel):
    username: str
    password: str


class UserOut(BaseModel):
    id: str | None = None
    username: str
    name: str
    role: str
    roleLabel: str
    initials: str
    source: str = "supabase"
