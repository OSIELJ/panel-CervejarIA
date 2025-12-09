# ✅ Checklist Rápido - Configuração Firebase

Use este checklist para garantir que tudo está configurado corretamente!

## 🔥 Firebase Console

- [ ] Projeto Firebase criado
- [ ] Authentication habilitado (Email/Password)
- [ ] Firestore Database criado
- [ ] Storage habilitado
- [ ] Regras do Firestore configuradas e publicadas
- [ ] Regras do Storage configuradas e publicadas
- [ ] App Web registrado no projeto
- [ ] Credenciais copiadas (firebaseConfig)

## 💻 Código

- [ ] `src/services/firebase.js` configurado com credenciais reais
- [ ] Todos os valores do firebaseConfig preenchidos
- [ ] Nenhum placeholder (YOUR_API_KEY, etc.) restante

## 📊 Dados Iniciais

- [ ] Coleção `levels` criada
- [ ] Documento `bronze` criado com campos: title, range, perks
- [ ] Documento `silver` criado com campos: title, range, perks
- [ ] Documento `gold` criado com campos: title, range, perks

## 👤 Usuário Admin

- [ ] Usuário criado em Authentication > Users
- [ ] Email e senha anotados
- [ ] Testado login no painel

## 🧪 Testes

- [ ] Projeto inicia sem erros (`npm start`)
- [ ] Login funciona com credenciais criadas
- [ ] Dashboard carrega
- [ ] "Gerenciar Níveis" mostra os 3 níveis
- [ ] "Gerenciar Carrossel" permite fazer upload
- [ ] "Gerar QR Code" funciona
- [ ] QR codes aparecem em "Lista de QR Codes"
- [ ] Dados aparecem no Firestore Console

## 📱 Integração Android (se aplicável)

- [ ] Mesmo projectId usado no Android e Web
- [ ] Regras permitem leitura do Android (allow read: if true)
- [ ] Android consegue ler `levels` e `carouselImages`

---

## 🎯 Status Final

- [ ] **TUDO CONCLUÍDO!** 🎉

---

## 📝 Valores Importantes (Anote Aqui)

**Project ID:** _________________________

**Email Admin:** _________________________

**Senha Admin:** _________________________

**API Key:** _________________________

---

**Quando todos os itens estiverem marcados, seu Firebase está 100% configurado!** ✅

