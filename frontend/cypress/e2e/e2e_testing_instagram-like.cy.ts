/// <reference types="cypress" />

describe('App testing', () => {
    it('create user', () => {
        cy.wait(3000)
        cy.visit('http://localhost:5173')
        cy.contains('Create Account').click()
        cy.get('input[placeholder="Username"]').type('testuser')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd123')
        cy.get('button[type="submit"]').click()
        cy.wait(1000)
        cy.url().should('include', '/social')
    })

    it('changes password', () => {
        cy.visit('http://localhost:5173')
        cy.contains('Forgot Password').click()
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('button[type="submit"]').click()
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
        cy.get('button[type="submit"]').click()
        cy.get('input[placeholder="New password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click()
        cy.get('div[class="success"]').should('contain', 'Password reset successful! You can now log in.')
    })

    it('delete user', () => {
        cy.visit('http://localhost:5173')
        cy.get('input[placeholder="Email"]').type('testuser@gmail.com')
        cy.get('input[placeholder="Password"]').type('Pa$$w0rd1234')
        cy.get('button[type="submit"]').click()
        cy.contains('Delete Account').click()
        cy.get('button').contains('Delete').click()
        cy.url().should('include', '/login')
    })
})