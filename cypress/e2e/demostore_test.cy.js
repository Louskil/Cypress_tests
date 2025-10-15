describe('Demostore Website Testing', () => {
  
  it('Should navigate through all pages', () => {
    const pages = [
      'https://demostore.website/index.php',
      'https://demostore.website/index.php?id_product=6&rewrite=mug-2&controller=product&id_lang=1',
      'https://demostore.website/index.php?id_product=8&rewrite=candle-3&controller=product&id_lang=1',
      'https://demostore.website/index.php?controller=authentication&back=https%3A%2F%2Fdemostore.website%2Findex.php',
      'https://demostore.website/index.php?controller=registration'
    ]

    pages.forEach((page) => {
      cy.visit(page)
      cy.url().should('include', page.split('?')[0])
      cy.get('body').should('be.visible')
    })
  })

  it('Should register new user', () => {
    cy.visit('https://demostore.website/index.php?controller=registration')
    
    const timestamp = Date.now()
    const testEmail = `testuser${timestamp}@test.com`
    
    cy.get('input[name="firstname"]').first().type('Test')
    cy.get('input[name="lastname"]').first().type('User')
    cy.get('input[name="email"]').first().type(testEmail)
    cy.get('input[name="password"]').first().type('StrongPassword123!')
    cy.get('input[name="birthday"]').type('05/31/1990')
    cy.get('input[name="customer_privacy"]').check({ force: true })
    cy.get('input[name="psgdpr"]').check({ force: true })
    cy.get('button[data-link-action="save-customer"]').click()
    
    cy.url({ timeout: 10000 }).should('not.include', 'controller=registration')
  })

  it('Should add products to cart and verify total', () => {
    // Додаємо перший товар - кружку за 35€
    cy.visit('https://demostore.website/index.php?id_product=6&rewrite=mug-2&controller=product&id_lang=1')
    cy.get('button.add-to-cart').click()
    cy.contains('Continue shopping', { timeout: 10000 }).click()

    // Додаємо другий товар - свічку за 25€
    cy.visit('https://demostore.website/index.php?id_product=8&rewrite=candle-3&controller=product&id_lang=1')
    cy.get('button.add-to-cart').click()
    cy.contains('Continue shopping', { timeout: 10000 }).click()

    // Переходимо до кошика
    cy.visit('https://demostore.website/index.php?controller=cart&action=show')
    
    // Перевіряємо наявність обох товарів у кошику
    cy.get('.cart-item').should('have.length', 2)
    
    // Шукаємо потрібні значення серед всіх елементів .value
    cy.get('.value').then(($values) => {
      // Фільтруємо тільки ті елементи, які містять числа 60 або 73.20
      const targetValues = $values.filter((index, element) => {
        const text = Cypress.$(element).text().trim()
        return text === '€60.00' || text === '€73.20'
      })
      
      // Маємо отримати 3 елементи: два по 60 і один 73.20
      expect(targetValues).to.have.length(3)
      
      // Рахуємо кількість кожного значення
      let count60 = 0
      let count73 = 0
      
      targetValues.each((index, element) => {
        const text = Cypress.$(element).text().trim()
        if (text === '€60.00') count60++
        if (text === '€73.20') count73++
      })
      
      expect(count60).to.equal(2)
      expect(count73).to.equal(1)
    })
  })

  it('Should test login page functionality', () => {
    cy.visit('https://demostore.website/index.php?controller=authentication&back=https%3A%2F%2Fdemostore.website%2Findex.php')
    
    cy.get('input#field-email').should('be.visible')
    cy.get('input#field-password').should('be.visible')
    cy.get('button#submit-login').should('be.visible')
    
    cy.contains('No account?').should('be.visible')
    cy.get('a[data-link-action="display-register-form"]').first().click()
    
    cy.url().should('include', 'controller=registration')
  })

  it('Should test product pages functionality', () => {
    cy.visit('https://demostore.website/index.php?id_product=6&rewrite=mug-2&controller=product&id_lang=1')
    cy.get('h1').should('contain', 'Mug')
    cy.get('.current-price').should('contain', '35')
    cy.get('button.add-to-cart').should('be.visible')
    
    cy.visit('https://demostore.website/index.php?id_product=8&rewrite=candle-3&controller=product&id_lang=1')
    cy.get('h1').should('contain', 'Candle')
    cy.get('.current-price').should('contain', '25')
    cy.get('button.add-to-cart').should('be.visible')
  })
})