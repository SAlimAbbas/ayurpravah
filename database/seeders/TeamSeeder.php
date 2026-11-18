<?php

namespace Database\Seeders;

use App\Models\TeamMember;
use App\Models\TeamSection;
use Illuminate\Database\Seeder;

class TeamSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Chairpersons / Directors
        $s1 = TeamSection::updateOrCreate(
            ['title' => 'Our Chairpersons/ Directors'],
            [
                'subtitle' => 'Apex Leadership & Patronage',
                'description' => 'Guiding the overarching vision, strategic alignments, and international standards for AYURPRAVAH 2027.',
                'layout_type' => 'directors',
                'sort_order' => 1,
                'is_active' => true,
            ]
        );

        $directors = [
            ['name' => 'Prof. (Dr.) Manoj Nesari', 'role' => 'Chairperson & Chief Patron', 'organization' => 'Advisor (Ayurveda), Ministry of Ayush', 'phone' => '+91 98112 00101', 'sort_order' => 1],
            ['name' => 'Vd. K. S. Dhiman', 'role' => 'Director General (Patron)', 'organization' => 'Former DG, CCRAS New Delhi', 'phone' => '+91 98112 00102', 'sort_order' => 2],
            ['name' => 'Dr. D. C. Katoch', 'role' => 'Co-Chairperson', 'organization' => 'Chief Medical Officer & CGHS Advisor', 'phone' => '+91 98112 00103', 'sort_order' => 3],
            ['name' => 'Prof. Sanjeev Sharma', 'role' => 'Academic Director', 'organization' => 'Vice Chancellor, National Institute of Ayurveda', 'phone' => '+91 98112 00104', 'sort_order' => 4],
            ['name' => 'Dr. Pooja Sabharwal', 'role' => 'National Coordinator', 'organization' => 'Associate Professor, CBPACS New Delhi', 'phone' => '+91 98112 00105', 'sort_order' => 5],
            ['name' => 'Dr. Ritu Sharma', 'role' => 'Clinical Strategy Director', 'organization' => 'Director, Clinical Protocols & Research Outreach', 'phone' => '+91 98112 00106', 'sort_order' => 6],
        ];

        foreach ($directors as $d) {
            TeamMember::updateOrCreate(
                ['team_section_id' => $s1->id, 'name' => $d['name']],
                [
                    'role' => $d['role'],
                    'organization' => $d['organization'],
                    'phone' => $d['phone'] ?? null,
                    'sort_order' => $d['sort_order'],
                    'is_published' => true,
                ]
            );
        }

        // 2. Executive Directors
        $s2 = TeamSection::updateOrCreate(
            ['title' => 'Executive Directors'],
            [
                'subtitle' => 'Visionary Directorate',
                'description' => 'Overseeing core institutional relationships, digital transformation, and clinical education.',
                'layout_type' => 'executive',
                'sort_order' => 2,
                'is_active' => true,
            ]
        );

        $executives = [
            ['name' => 'Dr. Sonali Sharma', 'role' => 'Executive Director', 'organization' => 'Global Knowledge Exchange & Yasharth Foundation', 'sort_order' => 1],
            ['name' => 'Dr. Shilpa Dixit', 'role' => 'Executive Director', 'organization' => 'Digital HealthTech & AI Diagnostics (AyurWings)', 'sort_order' => 2],
            ['name' => 'Dr. Rajesh Kumar', 'role' => 'Executive Director', 'organization' => 'Clinical CMEs, Skill Development & Operations', 'sort_order' => 3],
        ];

        foreach ($executives as $e) {
            TeamMember::updateOrCreate(
                ['team_section_id' => $s2->id, 'name' => $e['name']],
                [
                    'role' => $e['role'],
                    'organization' => $e['organization'],
                    'sort_order' => $e['sort_order'],
                    'is_published' => true,
                ]
            );
        }

        // 3. Organizing Team
        $s3 = TeamSection::updateOrCreate(
            ['title' => 'Organizing Team at AyurPravah'],
            [
                'subtitle' => 'Core Secretariat & Management',
                'description' => 'Dedicated clinicians and operational leaders orchestrating the 3-day assembly at IIT Delhi.',
                'layout_type' => 'grid',
                'sort_order' => 3,
                'is_active' => true,
            ]
        );

        $organizers = [
            ['name' => 'Dr. Amit Sharma', 'role' => 'Organizing Secretary', 'organization' => 'AyurPravah Central Secretariat', 'phone' => '+91 98765 00010', 'sort_order' => 1],
            ['name' => 'Dr. Shweta Singh', 'role' => 'Joint Organizing Secretary', 'organization' => 'Academic Partnerships Desk', 'phone' => '+91 98765 00011', 'sort_order' => 2],
            ['name' => 'Dr. Vivek Shukla', 'role' => 'Convener, Academic Sessions', 'organization' => 'Curriculum & Plenary Affairs', 'phone' => '+91 98765 00012', 'sort_order' => 3],
            ['name' => 'Dr. Renu Bala', 'role' => 'Convener, Delegate Hospitality', 'organization' => 'VIP Protocol & Logistics Cell', 'phone' => '+91 98765 00013', 'sort_order' => 4],
            ['name' => 'Dr. Neha Upadhyay', 'role' => 'Coordinator, Scientific Papers', 'organization' => 'Research & Abstract Screening Unit', 'phone' => '+91 98765 00014', 'sort_order' => 5],
            ['name' => 'Dr. Bharat Patel', 'role' => 'Coordinator, Venue & Exhibition', 'organization' => 'IIT Delhi On-Site Infrastructure', 'phone' => '+91 98765 00015', 'sort_order' => 6],
            ['name' => 'Dr. Jyoti Verma', 'role' => 'Coordinator, Registration & Passes', 'organization' => 'Delegate Experience Team', 'phone' => '+91 98765 00016', 'sort_order' => 7],
            ['name' => 'Dr. Sunita Meena', 'role' => 'Coordinator, Hands-on CMEs', 'organization' => 'Clinical Simulation Labs', 'phone' => '+91 98765 00017', 'sort_order' => 8],
        ];

        foreach ($organizers as $o) {
            TeamMember::updateOrCreate(
                ['team_section_id' => $s3->id, 'name' => $o['name']],
                [
                    'role' => $o['role'],
                    'organization' => $o['organization'],
                    'phone' => $o['phone'] ?? null,
                    'sort_order' => $o['sort_order'],
                    'is_published' => true,
                ]
            );
        }

        // 4. Steering Committee
        $s4 = TeamSection::updateOrCreate(
            ['title' => 'Steering Committee'],
            [
                'subtitle' => 'Strategic Guidance & Institutional Protocol',
                'description' => 'Senior faculty ensuring governance compliance, ethical alignment, and high-impact resolutions.',
                'layout_type' => 'grid',
                'sort_order' => 4,
                'is_active' => true,
            ]
        );

        $steering = [
            ['name' => 'Dr. Harish Bhakuni', 'role' => 'Steering Member', 'organization' => 'Dean, Faculty of Ayurveda, NIA Jaipur', 'phone' => '+91 98100 00121', 'sort_order' => 1],
            ['name' => 'Dr. Nitin Sharma', 'role' => 'Steering Member', 'organization' => 'National Convener, Inter-disciplinary Dialogue', 'phone' => '+91 98100 00122', 'sort_order' => 2],
            ['name' => 'Dr. Rameshwar Patidar', 'role' => 'Steering Member', 'organization' => 'Head, Drug Development & QC Standards', 'phone' => '+91 98100 00123', 'sort_order' => 3],
            ['name' => 'Dr. Tarun Sharma', 'role' => 'Steering Member', 'organization' => 'Director, Medical Affairs & AYUSH Enterprise', 'phone' => '+91 98100 00124', 'sort_order' => 4],
            ['name' => 'Dr. Anjali Tomar', 'role' => 'Steering Member', 'organization' => 'Secretary, Institutional Ethics Board', 'phone' => '+91 98100 00125', 'sort_order' => 5],
        ];

        foreach ($steering as $st) {
            TeamMember::updateOrCreate(
                ['team_section_id' => $s4->id, 'name' => $st['name']],
                [
                    'role' => $st['role'],
                    'organization' => $st['organization'],
                    'phone' => $st['phone'] ?? null,
                    'sort_order' => $st['sort_order'],
                    'is_published' => true,
                ]
            );
        }

        // 5. Region / State-Wise & International
        $s5 = TeamSection::updateOrCreate(
            ['title' => 'All by Region / State wise / International'],
            [
                'subtitle' => 'Pan-India & Global State Coordinators',
                'description' => 'Mobilizing medical colleges, state councils, local vaidya associations, and overseas delegations.',
                'layout_type' => 'state_filter',
                'sort_order' => 5,
                'is_active' => true,
            ]
        );

        $stateMembers = [
            // International
            ['name' => 'Dr. Christian Kessler', 'role' => 'International Coordinator (Europe)', 'organization' => 'Charité University Medical Center Berlin', 'state_region' => 'International', 'phone' => '+49 30 450000', 'sort_order' => 1],
            ['name' => 'Dr. Antonio Morandi', 'role' => 'International Coordinator (Italy)', 'organization' => 'President, Ayurvedic Point Milan', 'state_region' => 'International', 'phone' => '+39 02 450000', 'sort_order' => 2],
            ['name' => 'Dr. Scott Gerson', 'role' => 'International Coordinator (Americas)', 'organization' => 'Medical Director, National Institute of Ayurvedic Medicine, USA', 'state_region' => 'International', 'phone' => '+1 212 500000', 'sort_order' => 3],

            // Delhi NCR
            ['name' => 'Dr. Vikram Sharma', 'role' => 'State Coordinator (Delhi NCR)', 'organization' => 'Delhi Ayurveda Medical Council', 'state_region' => 'Delhi NCR', 'phone' => '+91 98111 00010', 'sort_order' => 4],
            ['name' => 'Dr. Meenakshi Gupta', 'role' => 'Associate Coordinator (Delhi NCR)', 'organization' => 'CBPACS New Delhi', 'state_region' => 'Delhi NCR', 'phone' => '+91 98111 00011', 'sort_order' => 5],

            // Uttar Pradesh
            ['name' => 'Dr. Ajay Kumar Pandey', 'role' => 'State Coordinator (Uttar Pradesh)', 'organization' => 'Faculty of Ayurveda, IMS BHU Varanasi', 'state_region' => 'Uttar Pradesh', 'phone' => '+91 94500 00020', 'sort_order' => 6],
            ['name' => 'Dr. Priya Srivastava', 'role' => 'Associate Coordinator (Lucknow / UP)', 'organization' => 'State Ayurveda College Lucknow', 'state_region' => 'Uttar Pradesh', 'phone' => '+91 94500 00021', 'sort_order' => 7],

            // Maharashtra
            ['name' => 'Dr. Mandar Bedekar', 'role' => 'State Coordinator (Maharashtra)', 'organization' => 'Tilak Ayurved Mahavidyalaya Pune', 'state_region' => 'Maharashtra', 'phone' => '+91 98220 00030', 'sort_order' => 8],
            ['name' => 'Dr. Sneha Kulkarni', 'role' => 'Associate Coordinator (Mumbai)', 'organization' => 'Podar Ayurved Medical College Mumbai', 'state_region' => 'Maharashtra', 'phone' => '+91 98220 00031', 'sort_order' => 9],

            // Gujarat
            ['name' => 'Dr. Hitesh Vyas', 'role' => 'State Coordinator (Gujarat)', 'organization' => 'ITRA (Institute of Teaching & Research in Ayurveda) Jamnagar', 'state_region' => 'Gujarat', 'phone' => '+91 98250 00040', 'sort_order' => 10],
            ['name' => 'Dr. Bhavna Patel', 'role' => 'Associate Coordinator (Ahmedabad)', 'organization' => 'Government Akhandanand Ayurveda College', 'state_region' => 'Gujarat', 'phone' => '+91 98250 00041', 'sort_order' => 11],

            // Kerala
            ['name' => 'Dr. K. Murali', 'role' => 'State Coordinator (Kerala)', 'organization' => 'Vaidyaratnam P. S. Varier Ayurveda College Kottakkal', 'state_region' => 'Kerala', 'phone' => '+91 94470 00050', 'sort_order' => 12],
            ['name' => 'Dr. Gopikrishnan', 'role' => 'Associate Coordinator (Thiruvananthapuram)', 'organization' => 'Government Ayurveda College Trivandrum', 'state_region' => 'Kerala', 'phone' => '+91 94470 00051', 'sort_order' => 13],

            // Karnataka
            ['name' => 'Dr. Girish Kumar', 'role' => 'State Coordinator (Karnataka)', 'organization' => 'Government Ayurveda Medical College Bengaluru', 'state_region' => 'Karnataka', 'phone' => '+91 98450 00060', 'sort_order' => 14],

            // Rajasthan
            ['name' => 'Dr. Mahendra Sharma', 'role' => 'State Coordinator (Rajasthan)', 'organization' => 'National Institute of Ayurveda Jaipur', 'state_region' => 'Rajasthan', 'phone' => '+91 94140 00070', 'sort_order' => 15],

            // Madhya Pradesh
            ['name' => 'Dr. Rakesh Patidar', 'role' => 'State Coordinator (Madhya Pradesh)', 'organization' => 'Pt. Khushilal Sharma Govt. Ayurveda Institute Bhopal', 'state_region' => 'Madhya Pradesh', 'phone' => '+91 94250 00080', 'sort_order' => 16],

            // Punjab & Haryana
            ['name' => 'Dr. Gurpreet Singh', 'role' => 'State Coordinator (Punjab & Haryana)', 'organization' => 'Shri Dhanwantry Ayurvedic College Chandigarh', 'state_region' => 'Punjab & Haryana', 'phone' => '+91 98140 00090', 'sort_order' => 17],
        ];

        foreach ($stateMembers as $sm) {
            TeamMember::updateOrCreate(
                ['team_section_id' => $s5->id, 'name' => $sm['name']],
                [
                    'role' => $sm['role'],
                    'organization' => $sm['organization'],
                    'state_region' => $sm['state_region'],
                    'phone' => $sm['phone'] ?? null,
                    'sort_order' => $sm['sort_order'],
                    'is_published' => true,
                ]
            );
        }

        // 6. Advisory Committee
        $s6 = TeamSection::updateOrCreate(
            ['title' => 'Advisory Committee'],
            [
                'subtitle' => 'Eminent Mentors & Senior Council',
                'description' => 'Veterans of Indian medicine, former vice chancellors, and regulatory authorities lending their sagacity.',
                'layout_type' => 'directors',
                'sort_order' => 6,
                'is_active' => true,
            ]
        );

        $advisors = [
            ['name' => 'Prof. V. K. Joshi', 'role' => 'Senior Advisor', 'organization' => 'Former Dean, IMS BHU & Chairman, Ayurvedic Pharmacopoeia Committee', 'sort_order' => 1],
            ['name' => 'Dr. Shailaja U.', 'role' => 'Senior Advisor', 'organization' => 'Vice Chancellor, Karnataka Sanskrit University / Ayurveda Faculty', 'sort_order' => 2],
            ['name' => 'Vd. Hemant Kushwaha', 'role' => 'Senior Advisor', 'organization' => 'Chief Clinical Mentor & Shalya Tantra Expert', 'sort_order' => 3],
            ['name' => 'Dr. Asim Ali Khan', 'role' => 'Senior Advisor', 'organization' => 'Director General, Traditional Medicine Research Council', 'sort_order' => 4],
            ['name' => 'Dr. G. S. Tomar', 'role' => 'Senior Advisor', 'organization' => 'President, World Academy of Ayurveda', 'sort_order' => 5],
            ['name' => 'Dr. S. K. Mishra', 'role' => 'Senior Advisor', 'organization' => 'Public Health Specialist & Integrative AYUSH Chair', 'sort_order' => 6],
            ['name' => 'Vd. Rajesh Kotecha', 'role' => 'Distinguished Advisor', 'organization' => 'Former Secretary, Ministry of Ayush', 'sort_order' => 7],
            ['name' => 'Prof. Tanuja Nesari', 'role' => 'Distinguished Advisor', 'organization' => 'Director, All India Institute of Ayurveda New Delhi', 'sort_order' => 8],
            ['name' => 'Vd. Jayant Deopujari', 'role' => 'Distinguished Advisor', 'organization' => 'President, Board of Ayurveda, NCISM', 'sort_order' => 9],
        ];

        foreach ($advisors as $adv) {
            TeamMember::updateOrCreate(
                ['team_section_id' => $s6->id, 'name' => $adv['name']],
                [
                    'role' => $adv['role'],
                    'organization' => $adv['organization'],
                    'sort_order' => $adv['sort_order'],
                    'is_published' => true,
                ]
            );
        }

        // 7. Scientific Committee
        $s7 = TeamSection::updateOrCreate(
            ['title' => 'Scientific Committee'],
            [
                'subtitle' => 'Academic Peer Review & Research Council',
                'description' => 'Reviewing original paper abstracts, blinded trial submissions, and clinical poster presentations.',
                'layout_type' => 'executive',
                'sort_order' => 7,
                'is_active' => true,
            ]
        );

        $scientific = [
            ['name' => 'Dr. Abhishek Dwivedi', 'role' => 'Chairman, Scientific Committee', 'organization' => 'Head of Translational Pharmacology & Phytochemistry', 'sort_order' => 1],
            ['name' => 'Dr. Arundhati Bose', 'role' => 'Co-Chairperson, Clinical Trials', 'organization' => 'Senior Scientist, Evidence-based Panchakarma Protocols', 'sort_order' => 2],
            ['name' => 'Dr. Alok Nath', 'role' => 'Chairperson, Botanical Quality Standards', 'organization' => 'Department of Dravyaguna & Ethnobotanical Authentication', 'sort_order' => 3],
        ];

        foreach ($scientific as $sci) {
            TeamMember::updateOrCreate(
                ['team_section_id' => $s7->id, 'name' => $sci['name']],
                [
                    'role' => $sci['role'],
                    'organization' => $sci['organization'],
                    'sort_order' => $sci['sort_order'],
                    'is_published' => true,
                ]
            );
        }

        // 8. Social Media Associations
        $s8 = TeamSection::updateOrCreate(
            ['title' => 'Social Media Associations'],
            [
                'subtitle' => 'Digital Community & Outreach Alliance',
                'description' => 'Amplifying authentic Ayurvedic science, clinical discussions, and conclave moments to 1.5 Lakh+ professionals worldwide.',
                'layout_type' => 'social_media',
                'sort_order' => 8,
                'is_active' => true,
            ]
        );

        $socialAccounts = [
            ['name' => '@ayurveda_digest', 'role' => 'Ayurveda Digest Network', 'sort_order' => 1],
            ['name' => '@ayush_bharat', 'role' => 'AYUSH Bharat Global', 'sort_order' => 2],
            ['name' => '@vaidya_sutra', 'role' => 'Vaidya Sutra Knowledge Hub', 'sort_order' => 3],
            ['name' => '@panchakarma_life', 'role' => 'Panchakarma Clinical Circle', 'sort_order' => 4],
            ['name' => '@ayur_research', 'role' => 'Ayurveda Research Forum', 'sort_order' => 5],
            ['name' => '@ayur_wings', 'role' => 'AyurWings HealthTech', 'sort_order' => 6],
            ['name' => '@herb_monographs', 'role' => 'Botanical Standards Society', 'sort_order' => 7],
            ['name' => '@ayush_startups', 'role' => 'AYUSH Innovators Club', 'sort_order' => 8],
            ['name' => '@dravyaguna_samiti', 'role' => 'Dravyaguna Scholars Group', 'sort_order' => 9],
            ['name' => '@charaka_mandapam', 'role' => 'Classical Ayurveda Samhita Forum', 'sort_order' => 10],
            ['name' => '@global_ayurveda', 'role' => 'Global Ayurveda Alliance', 'sort_order' => 11],
            ['name' => '@ayur_students', 'role' => 'All India Ayurveda Students Council', 'sort_order' => 12],
            ['name' => '@ayur_clinicians', 'role' => 'Integrated Clinicians Forum', 'sort_order' => 13],
            ['name' => '@ayush_policy', 'role' => 'AYUSH Policy Watch', 'sort_order' => 14],
            ['name' => '@rasashastra_lab', 'role' => 'Rasa Shastra & Bhasma Forum', 'sort_order' => 15],
            ['name' => '@nadi_pariksha', 'role' => 'Nadi Pariksha Mastermind', 'sort_order' => 16],
            ['name' => '@ayur_education', 'role' => 'Pedagogy & CME Hub', 'sort_order' => 17],
            ['name' => '@ayush_herbs', 'role' => 'Medicinal Plants Cultivators', 'sort_order' => 18],
        ];

        foreach ($socialAccounts as $sa) {
            TeamMember::updateOrCreate(
                ['team_section_id' => $s8->id, 'name' => $sa['name']],
                [
                    'role' => $sa['role'],
                    'sort_order' => $sa['sort_order'],
                    'is_published' => true,
                ]
            );
        }
    }
}
