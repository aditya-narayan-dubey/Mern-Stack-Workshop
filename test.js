//var demoVar= "Hello Var"
//console.log(demoVar)

// var demoVar = 'Demo var 0.2'
// console.log(demoVar)

// let demoLet = 'Demo Let'
// console.log(demoLet)

// demoLet= "Demo Let 0.2"
// console.log(demoLet)

// const demoConst= 'Demo Const'
// console.log(demoConst)

// demoConst= "Demo Const 0.2"
// console.log(demoConst)

// let demo1= 1;
// let demo2= '1'
// let demo3= true

// let demo4= []
// let demo5= {}
// function declaration
function greet (name){
    console.log("Hey", name)
}

console.log(greet("Aditya"))
console.log(greet("Harsh"))

// function expression 
const greetAgain = function (){
    console.log("Greet Again")
}
console.log(greetAgain())

const product = [
    {item:"Shirt", price: 550},
    {item:"Pant", price: 1000},
    {item:"T-Shirt", price: 300},
]
console.log(product)

// Higher order array method
// Map filter and reduce

//map 
const onlyItem= product.map((i)=> i.price)
console.log(onlyItem)

const morethanFiveHundred= product.filter((i) => i.price > 500)
console.log(morethanFiveHundred)

// 
const productAgain = [
    {product:"Shirt", price: 550},
    {product:"Pant", price: 1000},
    {product:"T-Shirt", price: 300},
    {product:"Demo", price: 600},
]
const onlygetItem= productAgain.map((i)=> i.product)
const onlygetprice= productAgain.map((i)=> i.price)

console.log(onlygetItem)
console.log(onlygetprice)

// 1. Ways to create components in React app
// a. class based components and b. function based component
// 2. Single Page App
// 3. JSX
// 4. Props and state (Props: sharing data b/w components and state:i)
// 5. Hooks -> fn of class based component in fun component
// a. useState : update state inside the component
// b. useEffect : handle lifecycle method 
