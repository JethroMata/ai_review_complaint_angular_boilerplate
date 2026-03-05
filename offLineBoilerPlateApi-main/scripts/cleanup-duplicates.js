// Add rootpath to help with module resolution
require('rootpath')();
require('dotenv').config();

const db = require('_helpers/db');
const { Op } = require('sequelize');

async function cleanupDuplicates() {
    try {
        console.log('Connecting to database...');
        await db.sequelize.authenticate();
        console.log('Database connected successfully\n');

        // Find all suggestions
        const suggestions = await db.Suggestion.findAll({
            order: [['created', 'DESC']]
        });

        console.log(`Found ${suggestions.length} total suggestions`);

        if (suggestions.length === 0) {
            console.log('No suggestions found to clean up.');
            process.exit(0);
        }

        // Group by messageText and find duplicates
        const duplicateGroups = new Map();
        
        suggestions.forEach(suggestion => {
            const key = `${suggestion.messageText}`;
            if (!duplicateGroups.has(key)) {
                duplicateGroups.set(key, []);
            }
            duplicateGroups.get(key).push(suggestion);
        });

        let duplicatesRemoved = 0;
        let keptCount = 0;

        // Process each group
        for (const [message, group] of duplicateGroups.entries()) {
            if (group.length > 1) {
                console.log(`\n📋 Found ${group.length} entries for message: "${message.substring(0, 50)}${message.length > 50 ? '...' : ''}"`);
                
                // Sort by created date (newest first) and prioritize those with aiReply
                group.sort((a, b) => {
                    // Prioritize those with aiReply
                    if (a.aiReply && !b.aiReply) return -1;
                    if (!a.aiReply && b.aiReply) return 1;
                    // Then sort by date (newest first)
                    return new Date(b.created) - new Date(a.created);
                });
                
                // Keep the best one (with aiReply if available, otherwise newest)
                const keepSuggestion = group[0];
                
                // Delete the rest
                for (let i = 1; i < group.length; i++) {
                    const suggestion = group[i];
                    await suggestion.destroy();
                    duplicatesRemoved++;
                    console.log(`  🗑️  Deleted duplicate suggestion ID: ${suggestion.id} (created: ${suggestion.created})`);
                }
                
                keptCount++;
                console.log(`  ✅ Kept suggestion ID: ${keepSuggestion.id}${keepSuggestion.aiReply ? ' (with AI reply)' : ' (no AI reply)'}`);
            }
        }

        console.log(`\n🎉 Cleanup complete!`);
        console.log(`   - Removed ${duplicatesRemoved} duplicate suggestions`);
        console.log(`   - Kept ${keptCount} unique suggestions`);
        
        // Show remaining suggestions
        const remaining = await db.Suggestion.findAll({
            order: [['created', 'DESC']]
        });
        console.log(`   - Total remaining suggestions: ${remaining.length}`);
        
        // Show sample of remaining suggestions
        if (remaining.length > 0) {
            console.log('\n📊 Remaining suggestions:');
            remaining.forEach((s, index) => {
                if (index < 5) { // Show first 5
                    console.log(`   ID: ${s.id} | ${s.messageText.substring(0, 30)}... | AI Reply: ${s.aiReply ? '✅' : '❌'}`);
                }
            });
        }
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during cleanup:', error);
        process.exit(1);
    }
}

// Run the cleanup
cleanupDuplicates();