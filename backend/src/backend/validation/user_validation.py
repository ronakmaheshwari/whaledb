import enum
from typing import Optional
from pydantic import BaseModel, EmailStr, Field

class User_Status_Enum(str, enum.Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    LOCKED = "LOCKED"
    UNVERIFIED = "UNVERIFIED"
    DELETED = "DELETED"

class Create_User(BaseModel):
    email: EmailStr
    password: str = Field(min_length=2, max_length=32)
    
class Login_User(BaseModel):
    email: EmailStr
    password: str = Field(min_length=2, max_length=32)