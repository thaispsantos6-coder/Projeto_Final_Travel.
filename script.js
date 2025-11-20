// Garante que o script só rode após o DOM estar totalmente carregado.
document.addEventListener('DOMContentLoaded', function () {
    // --- Variáveis Globais (Para Modals, Header e Search) ---
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const loginModal = document.getElementById('loginModal');
    const registerModal = document.getElementById('registerModal');
    const closeLoginModal = document.getElementById('closeLoginModal');
    const closeRegisterModal = document.getElementById('closeRegisterModal');
    const header = document.getElementById('header');
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const destinationGrid = document.getElementById('destination-grid');
    // Obtém todos os cartões de destino
    const destinationCards = Array.from(destinationGrid.getElementsByClassName('destination-card'));

    // --- Lógica do Modal ---
    function showModal(modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex', 'opacity-100');
        modal.querySelector('div:last-child').classList.remove('scale-95');
        modal.querySelector('div:last-child').classList.add('scale-100');
        document.body.style.overflow = 'hidden';
    }

    function hideModal(modal) {
        modal.classList.remove('opacity-100');
        modal.classList.add('opacity-0');
        modal.querySelector('div:last-child').classList.remove('scale-100');
        modal.querySelector('div:last-child').classList.add('scale-95');
        setTimeout(() => {
            modal.classList.add('hidden');
            // Garante que o scroll volte se todos os modais estiverem fechados
            if (!loginModal.classList.contains('opacity-100') && !registerModal.classList.contains('opacity-100')) {
                document.body.style.overflow = 'auto';
            }
        }, 300); 
    }

    loginBtn.addEventListener('click', () => showModal(loginModal));
    registerBtn.addEventListener('click', () => showModal(registerModal));
    closeLoginModal.addEventListener('click', () => hideModal(loginModal));
    closeRegisterModal.addEventListener('click', () => hideModal(registerModal));
    loginModal.querySelector('.modal-backdrop').addEventListener('click', () => hideModal(loginModal));
    registerModal.querySelector('.modal-backdrop').addEventListener('click', () => hideModal(registerModal));
    
    // Fechar modal com tecla ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === "Escape") {
            if (loginModal.classList.contains('opacity-100')) hideModal(loginModal);
            if (registerModal.classList.contains('opacity-100')) hideModal(registerModal);
        }
    });

    // --- Transformação do Header ao Rolar ---
    const navLinks = header.querySelectorAll('a');
    const loginButton = document.getElementById('loginBtn');
    
    function handleScroll() {
        if (window.scrollY > 100) {
            header.classList.add('bg-slate-900/95', 'shadow-2xl');
            header.classList.remove('bg-transparent');
            // Ajusta a cor dos links da nav
            navLinks.forEach(link => link.classList.remove('text-slate-200'));
            navLinks.forEach(link => link.classList.add('text-slate-100'));
            
            // Ajusta o estilo do botão de Login
            loginButton.classList.remove('border-custom-purple', 'text-custom-purple', 'hover:bg-custom-purple/20');
            loginButton.classList.add('border-slate-500', 'text-slate-400', 'hover:bg-slate-700/50');
        } else {
            header.classList.remove('bg-slate-900/95', 'shadow-2xl');
            header.classList.add('bg-transparent');
            // Restaura a cor dos links da nav
            navLinks.forEach(link => link.classList.remove('text-slate-100'));
            navLinks.forEach(link => link.classList.add('text-slate-200'));
            
            // Restaura o estilo do botão de Login
            loginButton.classList.remove('border-slate-500', 'text-slate-400', 'hover:bg-slate-700/50');
            loginButton.classList.add('border-custom-purple', 'text-custom-purple', 'hover:bg-custom-purple/20');
        }
    }

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Checagem inicial para aplicar o estilo correto caso a página carregue rolada.

    // --- Filtro Dinâmico de Destinos (Barra de Pesquisa) ---
    const handleSearch = (event) => {
         if (event.type === 'submit') { event.preventDefault(); }
         const searchTerm = searchInput.value.toLowerCase().trim();

         destinationCards.forEach(card => {
             const title = card.querySelector('h3').textContent.toLowerCase();
             const description = card.querySelector('p').textContent.toLowerCase();
             
             if (title.includes(searchTerm) || description.includes(searchTerm)) {
                 card.style.display = 'block';
             } else {
                 card.style.display = 'none';
             }
         });
    };

    searchForm.addEventListener('submit', handleSearch);
    searchInput.addEventListener('keyup', handleSearch);

    // --- Scroll Suave para links internos ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                 const headerOffset = document.getElementById('header').offsetHeight;
                 const elementPosition = targetElement.getBoundingClientRect().top;
                 // Ajusta a posição para levar em conta o header fixo
                 const offsetPosition = elementPosition + window.pageYOffset - (headerOffset + 20); 

                 window.scrollTo({
                     top: offsetPosition,
                     behavior: "smooth"
                 });
            }
        });
    });

    // --- LÓGICA DO PLANEJADOR DE ORÇAMENTO (Funcionalidade Diferente) ---

    const budgetInput = document.getElementById('budgetInput');
    const destinationSelect = document.getElementById('destinationSelect');
    const budgetFeedback = document.getElementById('budgetFeedback');
    const currencyRate = document.getElementById('currencyRate');
    const breakdownContainer = document.getElementById('breakdownContainer');
    
    // Dicionário de destinos com taxas simuladas e multiplicadores de custo (Reflete o custo de vida)
    const DESTINOS = {
        // Internacionais
        roma: { 
            name: 'Roma, Itália', 
            currency: 'EUR', 
            rate: 5.80, 
            costMultiplier: 1.0, 
            description: '1 EUR $\\approx$ R$ 5.80 (Câmbio Simulado)'
        },
        paris: { 
            name: 'Paris, França', 
            currency: 'EUR', 
            rate: 5.80, 
            costMultiplier: 1.1, 
            description: '1 EUR $\\approx$ R$ 5.80 (Câmbio Simulado)'
        },
        tokyo: { 
            name: 'Tóquio, Japão', 
            currency: 'JPY', 
            rate: 0.035, 
            costMultiplier: 1.2, 
            description: '100 JPY $\\approx$ R$ 3.50 (Câmbio Simulado)'
        },
        maldivas: { 
            name: 'Ilhas Maldivas', 
            currency: 'USD', 
            rate: 5.20, 
            costMultiplier: 1.5, 
            description: '1 USD $\\approx$ R$ 5.20 (Câmbio Simulado)'
        },
        // Nacionais (BRL, mas com custo de vida relativo simulado)
        riodejaneiro: { 
            name: 'Rio de Janeiro, Brasil', 
            currency: 'BRL', 
            rate: 1.0, 
            costMultiplier: 1.1, 
            description: '1 BRL = R$ 1,00 (Sem Câmbio, Custo Local Alto)'
        },
        fernandodenoronha: { 
            name: 'Fernando de Noronha, Brasil', 
            currency: 'BRL', 
            rate: 1.0, 
            costMultiplier: 1.4, 
            description: '1 BRL = R$ 1,00 (Sem Câmbio, Custo Local VIP)'
        },
        gramado: { 
            name: 'Gramado, Brasil', 
            currency: 'BRL', 
            rate: 1.0, 
            costMultiplier: 1.05, 
            description: '1 BRL = R$ 1,00 (Sem Câmbio, Custo Local Médio)'
        },
        portodegalinhas: { 
            name: 'Porto de Galinhas, PE', 
            currency: 'BRL', 
            rate: 1.0, 
            costMultiplier: 0.95, 
            description: '1 BRL = R$ 1,00 (Sem Câmbio, Custo Local Médio)'
        },
        maceio: { 
            name: 'Maceió, AL', 
            currency: 'BRL', 
            rate: 1.0, 
            costMultiplier: 0.9, 
            description: '1 BRL = R$ 1,00 (Sem Câmbio, Custo Local Baixo)'
        }
    };

    // Alocação padrão de porcentagens
    const ALLOCATION_PCT = {
        'Passagens (30%)': 0.30,
        'Acomodação (40%)': 0.40,
        'Atividades (15%)': 0.15,
        'Alimentação (15%)': 0.15
    };

    /** Formata um número para moeda BRL. */
    function formatCurrency(value) {
        return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    /** Atualiza todos os cálculos do planejador de orçamento. */
    function updatePlanner() {
        const totalBudget = parseFloat(budgetInput.value) || 0;
        const selectedDestinationKey = destinationSelect.value;
        const destination = DESTINOS[selectedDestinationKey];
        
        budgetFeedback.textContent = formatCurrency(totalBudget) + (totalBudget > 0 ? '' : ' (Insira seu valor)');
        
        // Atualiza a exibição da taxa de câmbio
        currencyRate.textContent = destination.description;
        
        breakdownContainer.innerHTML = ''; // Limpa a área de detalhamento
        
        let totalSpent = 0;

        for (const [category, percentage] of Object.entries(ALLOCATION_PCT)) {
            // Calcula a parcela base do orçamento
            let baseAmount = totalBudget * percentage;
            
            // Aplica o multiplicador de custo do destino (simulação de custo de vida)
            let adjustedAmount = baseAmount * destination.costMultiplier;
            
            totalSpent += adjustedAmount;
            
            // Converte para a moeda local (apenas para exibição)
            const amountInLocalCurrency = adjustedAmount / destination.rate;

            // Cria o elemento de breakdown (Passagens, Acomodação, etc.)
            const element = document.createElement('div');
            element.className = 'p-4 bg-slate-800 rounded-lg shadow-inner';
            element.innerHTML = `
                <div class="flex justify-between items-center mb-1">
                    <span class="text-lg font-semibold text-custom-purple">${category.split('(')[0].trim()}</span>
                    <span class="text-xl font-bold text-slate-100">${formatCurrency(adjustedAmount)}</span>
                </div>
                <p class="text-xs text-slate-400 mb-2">
                     ${(percentage * 100).toFixed(0)}% do seu orçamento (Ajustado por custo local)
                </p>
                <!-- Exibe o valor aproximado na moeda local -->
                <p class="text-sm text-slate-400 mb-3">
                    (Aprox. ${amountInLocalCurrency.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${destination.currency})
                </p>
                <div class="w-full bg-slate-700 rounded-full h-2.5">
                    <div class="progress-bar h-2.5 rounded-full" style="width: ${percentage * 100}%"></div>
                </div>
            `;
            breakdownContainer.appendChild(element);
        }

        // Feedback final (caso o custo ajustado ultrapasse o orçamento inicial)
        if (totalSpent > totalBudget * 1.05) { // Permite uma pequena margem (5%)
            displayMessage(`Atenção! O custo estimado total é de ${formatCurrency(totalSpent)}. Considere aumentar o orçamento para este destino!`, 'text-red-400');
        } else if (totalSpent > 0 && totalSpent <= totalBudget) {
            displayMessage(`Plano Concluído: Seu orçamento é adequado. Custo Total Estimado: ${formatCurrency(totalSpent)}`, 'text-green-400');
        } else if (totalBudget <= 0) {
             displayMessage('', 'text-white');
        }
    }
    
    /** Exibe uma mensagem de feedback no planejador. */
    function displayMessage(message, colorClass) {
        let msgElement = document.getElementById('plannerMessage');
        if (!msgElement) {
            msgElement = document.createElement('p');
            msgElement.id = 'plannerMessage';
            msgElement.className = 'text-center text-lg mt-6 font-bold transition-all duration-500';
            breakdownContainer.after(msgElement);
        }
        msgElement.textContent = message;
        msgElement.className = `text-center text-lg mt-6 font-bold transition-all duration-500 ${colorClass}`;
    }


    // Event Listeners para acionar a atualização do planner
    budgetInput.addEventListener('input', updatePlanner);
    destinationSelect.addEventListener('change', updatePlanner);

    // Chamada inicial para preencher com valores padrão
    updatePlanner();
});
