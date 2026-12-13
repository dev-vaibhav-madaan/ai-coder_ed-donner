class A:
    @classmethod
    def who(cls):
        return cls.__name__

# class B(A):
    pass
print(B)

print(B.who())