from typing import Any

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


class ChangeRequestCreate(BaseModel):
    transactionId: str
    requestedBy: str | None = None
    requestedByName: str
    reason: str
    proposedChanges: dict[str, Any] = Field(default_factory=dict)


class ChangeRequestResolve(BaseModel):
    decision: str
    reviewedBy: str | None = None
    reviewedByName: str | None = None
    reviewerRole: str = "administrador"
    adminComment: str | None = None


class ChangeRequestOut(BaseModel):
    id: str
    analysisRunId: str | None = None
    transactionId: str
    requestedBy: str | None = None
    requestedByName: str
    reason: str
    currentData: dict[str, Any] = Field(default_factory=dict)
    proposedChanges: dict[str, Any] = Field(default_factory=dict)
    status: str = "Pendiente"
    reviewedBy: str | None = None
    reviewedByName: str | None = None
    adminComment: str | None = None
    createdAt: str
    reviewedAt: str | None = None
