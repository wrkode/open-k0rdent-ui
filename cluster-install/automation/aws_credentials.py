#!/usr/bin/env python3

import os
import re
from playwright.sync_api import sync_playwright
from dotenv import load_dotenv

def update_env_file(env_vars):
    """Update the .env file with new AWS credentials"""
    env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
    
    # Read existing .env file
    try:
        with open(env_path, 'r') as f:
            lines = f.readlines()
    except FileNotFoundError:
        lines = []
    
    # Update or add AWS credentials
    new_lines = []
    aws_keys = ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_SESSION_TOKEN']
    
    # Process existing lines, ensuring each line only contains one variable
    for line in lines:
        # Skip lines that start with AWS credential variables
        if any(line.strip().startswith(key + '=') for key in aws_keys):
            continue
        # Split lines that might contain multiple variables
        for var in line.strip().split():
            if var and not any(var.startswith(key + '=') for key in aws_keys):
                new_lines.append(var + '\n')
    
    # Add new AWS credentials, removing 'export ' prefix if present
    for key, value in env_vars.items():
        # Remove 'export ' prefix if present
        if key.startswith('export '):
            key = key[7:]  # Remove 'export ' prefix
        # Remove 'export' from the value if present
        value = value.replace('export ', '')
        new_lines.append(f"{key}={value}\n")
    
    # Write back to .env file
    with open(env_path, 'w') as f:
        f.writelines(new_lines)

def main():
    # Load environment variables
    load_dotenv()
    aws_credential_site = os.getenv('AWS_CREDENTIAL_SITE')
    aws_org = os.getenv('AWS_ORG')
    
    if not aws_credential_site:
        print("Error: AWS_CREDENTIAL_SITE not found in environment variables")
        return
    if not aws_org:
        print("Error: AWS_ORG not found in environment variables")
        return

    with sync_playwright() as p:
        # Launch browser
        browser = p.chromium.launch(headless=False)
        context = browser.new_context()
        page = context.new_page()
        
        try:
            # Navigate to the AWS credentials site
            print(f"Navigating to {aws_credential_site}")
            page.goto(aws_credential_site)
            
            # Wait for user authentication
            print("Please complete the AWS authentication process in the browser...")
            input("Press Enter when you have completed the authentication...")
            
            # Wait for AWS access portal page
            print("Waiting for AWS access portal page...")
            page.wait_for_selector("text=AWS access portal")
            
            # Find and click the AWS_ORG text
            print(f"Looking for organization: {aws_org}")
            org_selector = f"text={aws_org}"
            page.wait_for_selector(org_selector)
            page.click(org_selector)
            
            # Click the Access keys link
            print("Clicking Access keys...")
            page.wait_for_selector("text=Access keys")
            page.click("text=Access keys")
            
            # Wait for and click the copy button
            print("Waiting for copy button...")
            copy_button = page.wait_for_selector('button[aria-label="Copy AWS environment variables"]')
            copy_button.click()
            
            # Get clipboard contents
            clipboard_text = page.evaluate('navigator.clipboard.readText()')
            
            # Parse the environment variables
            env_vars = {}
            for line in clipboard_text.split('\n'):
                if '=' in line:
                    key, value = line.split('=', 1)
                    env_vars[key] = value.strip()
            
            # Update .env file
            print("Updating .env file with new AWS credentials...")
            update_env_file(env_vars)
            print("AWS credentials have been updated successfully!")
            
        except Exception as e:
            print(f"An error occurred: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    main() 