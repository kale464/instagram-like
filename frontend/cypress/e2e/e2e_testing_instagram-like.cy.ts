/// <reference types="cypress" />

describe('App testing', () => {
    it('creates user', () => {
        cy.wait(10000)
        cy.visit('http://localhost:5173')
        cy.contains('Create Account').click()
        cy.get('input[placeholder="Username"]').type('testuser')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd123', { force: true })
        cy.get('button[type="submit"]').click({ force: true })
        cy.url().should('include', '/social')
    })

    it('logs in and logs out', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd123')
        cy.get('button[type="submit"]').click({ force: true })
        cy.url().should('include', '/social')
        cy.get('a[href="/logout"]').click()
        cy.url().should('include', '/login')
    })

    it('does not let you access social page without login', () => {
        cy.visit('http://localhost:5173/social')
        cy.url().should('include', '/login')
    })

    it('fails to login with invalid credentials', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('wrongpassword')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('div[class="error"]').should('contain', 'Wrong email or password')
    })

    it('fails to create user with existing email and username', () => {
        cy.visit('http://localhost:5173')
        cy.contains('Create Account').click()
        cy.get('input[placeholder="Username"]').type('testuser')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd123', { force: true })
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('div[class="error"]').should('contain', 'An account with this email and username already exists.')
    })

    it('fails to create user with existing email', () => {
        cy.visit('http://localhost:5173')
        cy.contains('Create Account').click()
        cy.get('input[placeholder="Username"]').type('newuser')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd123', { force: true })
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('div[class="error"]').should('contain', 'An account with this email already exists.')
    })

    it('fails to create user with existing username', () => {
        cy.visit('http://localhost:5173')
        cy.contains('Create Account').click()
        cy.get('input[placeholder="Username"]').type('testuser')
        cy.get('input[placeholder="Email"]').type('test@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd123', { force: true })
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('div[class="error"]').should('contain', 'An account with this username already exists.')
    })

    it('fails to update password with wrong email', () => {
        cy.visit('http://localhost:5173')
        cy.contains('Forgot Password').click()
        cy.get('input[placeholder="Email"]').type('test@gmail.com')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('div[class="error"]').should('contain', 'No users found with that email address.')
    })

    it('fails to update password with wrong verification code', () => {
        cy.visit('http://localhost:5173')
        cy.contains('Forgot Password').click()
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('button[type="submit"]').click({ force: true })
        cy.wait(1000)
        cy.get('input[placeholder="Recovery code"]').type('1')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('div[class="error"]').should('contain', 'Invalid recovery code')
    })

    it('changes password', () => {
        cy.visit('http://localhost:5173')
        cy.contains('Forgot Password').click()
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('button[type="submit"]').click({ force: true })
        cy.wait(1000)
        cy.request('http://localhost:8025/api/v2/messages').then(res => {
            const latest = res.body.items[0]
            const body = latest.Content.Body
            const match = body.match(/\d{6}/)
            expect(match).to.not.be.null
            const recoveryCode = match[0]
            cy.log('Recovery code:', recoveryCode)
            cy.get('input[placeholder="Recovery code"]').type(recoveryCode)
        })
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('input[placeholder="New password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('div[class="success"]').should('contain', 'Password reset successful! You can now log in.')
    })

    it('adds post', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('button[class="add-post-button"]').click()
        cy.get('input[placeholder="Description"]').type('test post')
        cy.get('input[placeholder="Image URL (optional)"]').type('https://upload.wikimedia.org/wikipedia/commons/1/11/Test-Logo.svg')
        cy.contains('Add image').click()
        cy.get('input[placeholder="Image URL (optional)"]').last().type('https://upload.wikimedia.org/wikipedia/commons/1/11/Test-Logo.svg')
        cy.get('button[class="create-btn"]').click()
        cy.get('div[class="post"]').first().should('contain', 'test post')
    })

    it('updates post', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('div[class="post"]').first().find('button').contains('Update').click()
        cy.get('input[placeholder="Description"]').clear().type('updated post')
        cy.get('button[class="remove-image"]').last().click()
        cy.get('button[class="update-btn"]').click()
        cy.get('div[class="post"]').first().should('contain', 'updated post')
    })

    it('doesn\'t create comment if it\'s empty', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('input[placeholder="Add a comment..."]').first().type('{enter}')
        cy.reload()
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('input.update-comment').should('not.exist')
    })

    it('creates comment', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('input[placeholder="Add a comment..."]').first().type('test comment{enter}')
        cy.get('input[class="update-comment"]').first().should('have.value', 'test comment')
    })

    it('updates comment', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('input[class="update-comment"]').first().type('{selectAll}{backspace}updated comment{enter}')
        cy.get('input[class="update-comment"]').first().should('have.value', 'updated comment')
    })

    it('doesn\'t update comment with empty text', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('input[class="update-comment"]').first().type('{selectAll}{backspace}{enter}')
        cy.reload()
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('input[class="update-comment"]').first().should('have.value', 'updated comment')
    })

    it('deletes comment', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('button[class="delete-comment"]').first().click()
        cy.get('div[class="post"]').first().should('not.contain', 'updated comment')
    })

    it('deletes post', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.get('div[class="post"]').first().find('button').contains('Delete').click()
        cy.get('button[class="delete-btn"]').click()
        cy.get('div[class="post"]').first().should('not.contain', 'test post')
    })

    it('deletes user', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click({ force: true })
        cy.contains('Delete Account').click()
        cy.get('button').contains('Delete').click()
        cy.url().should('include', '/login')
    })
})