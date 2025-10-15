describe('Math Page Automation', () => {
  it('Should complete all required actions', () => {
    // 1. Відкрити сторінку
    cy.visit('http://suninjuly.github.io/math.html')

    // 2. Прочитати значення змінної x
    cy.get('#input_value').invoke('text').then((xText) => {
      const x = parseInt(xText.trim())
      
      // 3. Обчислити математичну функцію від x
      const result = Math.log(Math.abs(12 * Math.sin(x)))
      
      // 4. Ввести відповідь в текстове поле
      cy.get('#answer').type(result.toString())
      
      // 5. Вибрати checkbox "I'm the robot"
      cy.get('#robotCheckbox').check()
      
      // 6. Вибрати radiobutton "Robots rule!"
      cy.get('#robotsRule').check()
      
      // 7. Натиснути кнопку Submit
      cy.get('button[type="submit"]').click()
    })
  })
})