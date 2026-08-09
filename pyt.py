class Employee:
  def __init__(self, name, salary, email=None):
    self.name = name 
    self._salary = salary
    self.__email = email
  def greetings(self):
    return f"Hello, my name is {self.name} and I earn ${self.salary} per year."  
account = Employee("John", 1000, "john@example.com")
print(account.name)              # Works
print(account._salary)            # Works (but bad practice)
# print(account.__email)        # AttributeError!
print(account._Employee__email)

class BankAccount:
  __balance =0
  def __init__(self, account_number):
    self.account_number = account_number
  @property
  def  bal(self):
    return self.__balance
  @bal.setter
  def bal(self, amount):
    if amount < 0:
      raise ValueError("Balance cannot be negative.")
    self.__balance = amount
  def deposit(self, amount):
    if amount <= 0:
      raise ValueError("Deposit amount must be positive.")
    self.__balance += amount
  def withdraw(self, amount):
    if amount <= 0:
      raise ValueError("Withdrawal amount must be positive.")
    if amount > self.__balance:
      raise ValueError("Insufficient funds.")
    self.__balance -= amount

acc = BankAccount("123456789")
acc.deposit(1000)
acc.withdraw(500)
print(acc.bal)  # Output: 500
acc.bal = 2000  # Using the setter to update balance
print(acc.bal)  # Output: 2000

acc1 = BankAccount("987654321")
print(acc1.bal) #

class Engine:
  def __init__(self, horsepower):
    self.horsepower = horsepower
  def start(self):
    return f"Engine with {self.horsepower} HP started."
class Car:
  def __init__(self, make, model, engine):
    self.make = make
    self.model = model
    self.engine = engine
  def start(self):
    return f"{self.make} {self.model} is starting. {self.engine.start()}"

car = Car("Toyota", "Camry", Engine(200))
print(car.start())  # Output: "Toyota Camry is starting. Engine with 200 HP started."

class Parent:
  def __init__(self, name):
    self.name = name
  def greet(self):
    return f"Hello from {self.name}!"
class Parent1:
  def __init__(self, id):
    self.id = id
  def greet(self):
    return f"Hello from {self.id}!"
class Child(Parent, Parent1):
  def __init__(self, name, age, id):
    Parent.__init__(self, name)
    Parent1.__init__(self, id)
    self.age = age
  def greet(self):
    return f"Hello from {self.name}, who is {self.age} years old!"
class Child1(Parent):
  def __init__(self, name, age):
    Parent.__init__(self, name)
    self.age = age
  def greet(self):
    return f"Hello from {self.name}, who is {self.age} years old!"
child = Child("Alice", 10,1)
print(child.greet())  # Output: "Hello from Alice, who is 10 years

