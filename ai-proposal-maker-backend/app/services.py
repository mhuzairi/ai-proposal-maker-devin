import openai
from typing import Dict, List, Any, Optional
import json
import os
from dotenv import load_dotenv

load_dotenv()

class OpenAIService:
    def __init__(self):
        self.client = openai.OpenAI(
            api_key=os.getenv("OPENAI_API_KEY", "your-openai-api-key-here")
        )
    
    async def analyze_document(self, file_content: str, file_type: str) -> Dict[str, Any]:
        """Analyze uploaded RFP document and extract requirements"""
        try:
            prompt = f"""
            Analyze the following {file_type} document content and extract:
            1. Key requirements and specifications
            2. Important deadlines and milestones
            3. Budget constraints or financial information
            4. Technical specifications
            5. Compliance requirements
            
            Document content:
            {file_content}
            
            Please provide a structured analysis in JSON format with the following keys:
            - extracted_requirements: A comprehensive summary of all requirements
            - key_points: An array of the most important points
            - compliance_check: An object with compliance requirements and their status
            - deadlines: An array of important dates and deadlines
            - budget_info: Any budget or financial constraints mentioned
            """
            
            response = await self.client.chat.completions.create(
                model="gpt-4",
                messages=[
                    {"role": "system", "content": "You are an expert document analyzer specializing in RFP and proposal documents."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3
            )
            
            result = json.loads(response.choices[0].message.content)
            return result
            
        except Exception as e:
            return {
                "extracted_requirements": f"Error analyzing document: {str(e)}",
                "key_points": [],
                "compliance_check": {},
                "deadlines": [],
                "budget_info": "Not available"
            }
    
    async def generate_proposal(self, requirements: str, customer_profile: Optional[Dict] = None) -> Dict[str, Any]:
        """Generate proposal content based on requirements and customer profile"""
        try:
            customer_context = ""
            if customer_profile:
                customer_context = f"\nCustomer Profile: {json.dumps(customer_profile, indent=2)}"
            
            prompt = f"""
            Create a comprehensive business proposal based on the following requirements:
            
            Requirements:
            {requirements}
            {customer_context}
            
            Please generate a professional proposal with the following sections:
            1. Executive Summary
            2. Understanding of Requirements
            3. Proposed Solution
            4. Timeline and Milestones
            5. Budget and Pricing
            6. Team and Qualifications
            7. Next Steps
            
            Format the response as JSON with:
            - generated_content: The full proposal text
            - sections: An array of objects with section titles and content
            - suggestions: An array of improvement suggestions
            """
            
            response = await self.client.chat.completions.create(
                model="gpt-4",
                messages=[
                    {"role": "system", "content": "You are an expert proposal writer with extensive experience in creating winning business proposals."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7
            )
            
            result = json.loads(response.choices[0].message.content)
            return result
            
        except Exception as e:
            return {
                "generated_content": f"Error generating proposal: {str(e)}",
                "sections": [],
                "suggestions": ["Please check your OpenAI API configuration"]
            }

class DocumentProcessingService:
    @staticmethod
    def extract_text_from_file(file_path: str, file_type: str) -> str:
        """Extract text content from uploaded files"""
        try:
            if file_type.lower() in ['txt', 'md']:
                with open(file_path, 'r', encoding='utf-8') as file:
                    return file.read()
            elif file_type.lower() == 'pdf':
                return "PDF content extraction would be implemented here with PyPDF2 or similar library"
            elif file_type.lower() in ['doc', 'docx']:
                return "Word document content extraction would be implemented here with python-docx"
            else:
                return "Unsupported file type"
        except Exception as e:
            return f"Error extracting text: {str(e)}"

class VisualizationService:
    @staticmethod
    def generate_gantt_chart_config(timeline_data: List[Dict]) -> Dict[str, Any]:
        """Generate configuration for Gantt chart visualization"""
        return {
            "type": "gantt",
            "data": timeline_data,
            "options": {
                "responsive": True,
                "scales": {
                    "x": {
                        "type": "time",
                        "time": {
                            "unit": "week"
                        }
                    }
                }
            }
        }
    
    @staticmethod
    def generate_pricing_calculator_config(pricing_data: Dict) -> Dict[str, Any]:
        """Generate configuration for pricing calculator"""
        return {
            "type": "pricing_calculator",
            "data": pricing_data,
            "components": [
                {"name": "Base Cost", "value": pricing_data.get("base_cost", 0)},
                {"name": "Additional Features", "value": pricing_data.get("features_cost", 0)},
                {"name": "Timeline Adjustment", "value": pricing_data.get("timeline_cost", 0)},
                {"name": "Total", "value": pricing_data.get("total_cost", 0)}
            ]
        }
