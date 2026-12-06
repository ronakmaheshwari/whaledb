import math
import random


def token_generator(length: str) -> str:
    alphabets = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    otp = ""
    for i in range(length):
        otp += alphabets[math.floor(random.random() * len(alphabets))]
    return otp