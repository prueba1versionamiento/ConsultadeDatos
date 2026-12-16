import { Component, OnInit, AfterViewInit, ViewChild, Input, SimpleChanges, QueryList, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { TipoRequisitoEnum } from '../../utilDocsRequisitos/enum/tiporequisito.enum';
import { TabDocsRequisitoComponent } from '../../utilDocsRequisitos/componentes/tabdocsrequisitos';

@Component({
    selector: 'app-docs-tramite-requisitos',
    templateUrl: 'docsTramiteRequisitos.html',
    standalone: false
})
export class DocsTramiteRequisitosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChildren(TabDocsRequisitoComponent) tabTareaRequisitoComponent: QueryList<TabDocsRequisitoComponent>;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input() ctareasiguiente: any = null;

    public lpoliticas: any = [];

    public lrequisitos: any = [];

    public tramitetarea: any = {};

    public resultadotarea = null;

    public tabsTramiteRequisitos: any[] = [];

    lGruposTramitesPoliticas: any[] = [];
    lGruposTramitesDocumentos: any[] = [];

    //Maps para precargar la info de las politicas y documentos
    docsRequisitosPorPersona: Map<string, Map<string, any[]>> = new Map();
    politicasPorGrupo: Map<number, any[]> = new Map();

    //Variable que indica si los documentos son digitalizados
    @Input() esDigitalizacionDeDocumentos: any = null;


    //Validaciones para la verificacion de la persona
    @Input() personasVerificacion!: { longitud: number, personasValidadas: any[], relaciones: any };

    //CONFIGURACION TABS DINAMICAS
    cdetalleprincipal = "";
    activeTabIndex: number = 0;
    cpersonaDinamica: any = null;
    cpersonacodeudor: any = null;
    cpersonagarantia: any = null;
    cpersonacogarante: any = null;

    public lopcionesDinamica: SelectItem[] = [{ label: '...', value: null }];
    public lcodeudor: any[] = [];
    public lgarante: any[] = [];
    public lcogarantes: any[] = [];

    //ES EL REGISTRO SOLICITUD DEL TRAMITE
    public solicitudReg: any;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TbpmTramiteRequisitos', 'TBPMTRAMITEREQUISITOS', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.cdetalleprincipal = TipoRequisitoEnum.PRINCIPAL;
    }

    ngAfterViewInit() {
    }

    ngOnChanges(changes: SimpleChanges) {
        this.cambiarestadospoliticas(changes);
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }


    consultar() {
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.crequisitotramite', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubqueryPorSentencia('select b.nombre from TdocTipoDocumento b, TbpmRequisitos r, TbpmRequisitosTramiteParam p where t.crequisitotramite = p.pk and r.cmodelo= b.pk.cmodelo and r.ctipodocumento = b.pk.ctipodocumento and p.crequisito = r.pk', 'ntipodocumento');
        consulta.addSubqueryPorSentencia('select r.manejadocumento from TbpmRequisitos r, TbpmRequisitosTramiteParam p where t.crequisitotramite = p.pk and r.pk = p.crequisito', 'manejadocumento');
        consulta.addSubqueryPorSentencia('select r.nombre from TbpmRequisitos r, TbpmRequisitosTramiteParam p where t.crequisitotramite = p.pk and r.pk = p.crequisito', 'npolitica');
        consulta.addSubqueryPorSentencia('select r.siglas from TbpmRequisitos r, TbpmRequisitosTramiteParam p where t.crequisitotramite = p.pk and r.pk = p.crequisito', 'siglas');
        consulta.addSubqueryPorSentencia('select r.permiteexcepcion from TbpmRequisitos r, TbpmRequisitosTramiteParam p where t.crequisitotramite = p.pk and r.pk = p.crequisito', 'permiteexcepcion');
        consulta.addSubqueryPorSentencia('select r.automatico from TbpmRequisitos r, TbpmRequisitosTramiteParam p where t.crequisitotramite = p.pk and r.pk = p.crequisito', 'automatico');
        consulta.addSubqueryPorSentencia('select r.cgruporequisito from TbpmRequisitos r, TbpmRequisitosTramiteParam p where t.crequisitotramite = p.pk and r.pk = p.crequisito', 'cgruporequisito');
        consulta.addSubquery('TdocTipoRegistro', 'xpaths3', 'nxPathLocation', 'i.pk = t.cdocumento');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona');
        consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'nidentificacion', 'i.pk.cpersona = t.cpersona');
        consulta.cantidad = 100;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.idtramite = this.tramitetarea.idtramite;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod == "OK") {
            this.docsRequisitosPorPersona = new Map();
            this.activeTabIndex = 0;
            this.cpersonaDinamica = null;
            this.cpersonacodeudor = null;
            this.cpersonagarantia = null;
            this.tabsTramiteRequisitos = resp.TIPOREQUISITOSTRAMITE;
            this.lpoliticas = this.lregistros.filter(o => { return o.mdatos.manejadocumento == false });
            this.lrequisitos = this.lregistros.filter(o => { return o.mdatos.manejadocumento == true });
            this.precargarValidadorDocumentosCargados();
            this.precargarRequisitosTareaGrupos();
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public crearDtoMantenimiento() {
        this.lregistros = [];
        this.lregistros = [...this.lpoliticas, ...this.lrequisitos];
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {

    }

    public precommitDocumentos(rqMantenimiento: any): boolean {
        if (this.resultadotarea == 'N') return true;


        if (this.saltaValidacionesSiNoEsDigitalizacion()) {
            return this.verificarDocumentosInvalidos(rqMantenimiento);
        }

        //Copia del objeto original para no perder la referencia
        const larreglosOriginal = JSON.parse(JSON.stringify(this.lregistros));

        //Se agrega validacion de la verificacion de la persona cuando cumpla la condicion de la tran = 450 y mod = 7
        /************* INICIO VALIDACION PERSONAS ***********************/
        if (this.esVerificacionPersonaRequerida()) {
            return false;
        }
        /************* FIN VALIDACION PERSONAS ***********************/

        /************* INICIO VALIDACION DOCUMENTOS ***********************/
        if (this.esValidacionDocumentosFallida()) {
            // Restaurar el estado original de requiereverificacion
            this.restaurarDatosRegistroOriginal(larreglosOriginal);
            return false;
        }
        /************* FIN VALIDACION DOCUMENTOS ***********************/

        /************* INICIO VALIDACION POLITICAS ***********************/
        //Aqui se debe hacer la logica para la seccion de politicas
        if (this.esValidacionPoliticasFallida()) {
            // Restaurar el estado original de requiereverificacion
            this.restaurarDatosRegistroOriginal(larreglosOriginal);
            return false;
        }
        /************* FIN VALIDACION POLITICAS ***********************/


        return this.verificarDocumentosInvalidos(rqMantenimiento);

    }

    private verificarDocsRequisitosDocumentoExisteGestor(item: any) {
        if (item.esdocumentoinvalido || !item.mdatos['manejadocumento']) return false; // documento invalido no realiza verificacion
        return item.requiereverificacion != null && item.requiereverificacion && (item.verificado == null || !item.verificado);
    }


    private verificarDocsRequisitos(item: any) {
        if (item.esdocumentoinvalido || !item.mdatos['manejadocumento']) return false; // documento invalido no realiza verificacion
        //VERIFICAMOS SI EL ARCHIVO SE SUBIO EN ESTE MOMENTO
        let verificardoc = 'verificardoc' in item.mdatos ? item.mdatos.verificardoc : true;
        return verificardoc && item.requiereverificacion != null && item.requiereverificacion && (item.verificado == null || !item.verificado);
    }

    private mostrarmensajeRequisito(item: any) {
        const manejadoc = item.mdatos['manejadocumento'];
        if (manejadoc) {
            let mensaje = 'SE REQUIERE LA VERIFICACIÓN DEL GRUPO: ' + this.lGruposTramitesDocumentos.find(o => o.pk === item.mdatos['cgruporequisito'])?.nombre + ', DOCUMENTO: ' + item.mdatos['ntipodocumento'];
            this.mostrarMensajeError(this.getMensajeDetallePersona(item, mensaje));
        } else {
            this.mostrarMensajeError('SE REQUIERE LA VERIFICACIÓN: ' + item.mdatos['npolitica']);
        }
    }

    cambiarestadospoliticas(changes: SimpleChanges) {
        if (this.mod === 7 && this.tran === 450) {
            if (!this.estaVacio(changes?.personasVerificacion?.currentValue)) {
                const personasValidadas = changes.personasVerificacion.currentValue.personasValidadas;
                const relaciones = changes.personasVerificacion.currentValue.relaciones;
                const ldeudor = personasValidadas.filter(item => item.relacion === "DEUDOR");
                const lcodeudor = personasValidadas.filter(item => item.relacion === "CODEUDOR");
                const lgarante = personasValidadas.filter(item => item.relacion === "GARANTE");
                const lconyugue = personasValidadas.filter(item => item.relacion === "CÓNYUGE");
                this.lpoliticas.filter(item => item.mdatos.automatico)
                    .forEach(item => {
                        if (item.crequisitotramite === 24) {
                            if (this.estaVacio(relaciones["DEUDOR"])) {
                                item.verificado = true;
                            } else {
                                if (ldeudor.length === relaciones["DEUDOR"]) {
                                    item.verificado = ldeudor.every(elemento => elemento.validado === true);
                                }
                            }
                            return;
                        }
                        if (item.crequisitotramite === 25) {
                            if (this.estaVacio(relaciones["CODEUDOR"])) {
                                item.verificado = true;
                            } else {
                                if (lcodeudor.length === relaciones["CODEUDOR"]) {
                                    item.verificado = lcodeudor.every(elemento => elemento.validado === true);
                                }
                            }
                            return;
                        }
                        if (item.crequisitotramite === 26) {
                            if (this.estaVacio(relaciones["GARANTE"])) {
                                item.verificado = true;
                            } else {
                                if (lgarante.length === relaciones["GARANTE"]) {
                                    item.verificado = lgarante.every(elemento => elemento.validado === true);
                                }
                            }

                            return;
                        }

                        if (item.crequisitotramite === 27) {
                            if (this.estaVacio(relaciones["CÓNYUGE"])) {
                                item.verificado = true;
                            } else {
                                if (lconyugue.length === relaciones["CÓNYUGE"]) {
                                    item.verificado = lconyugue.every(elemento => elemento.validado === true);
                                }
                            }

                            return;
                        }
                        //Se setea por que no posee esta seccion en la solicitud
                        item.verificado = true;
                    });
            }
        }
    }

    /**
   * Verifica si se requiere la validación de la información de la persona.
   * Retorna true si la validación falla, de lo contrario false.
   */
    private esVerificacionPersonaRequerida(): boolean {
        if (this.mod !== 7 || this.tran !== 450 || this.resultadotarea !== 'A') {
            return false;
        }

        const personasVerificacion = this.personasVerificacion;
        if (this.estaVacio(personasVerificacion) ||
            this.estaVacio(personasVerificacion.personasValidadas) ||
            personasVerificacion.personasValidadas.length === 0 ||
            personasVerificacion.longitud !== personasVerificacion.personasValidadas.length ||
            personasVerificacion.personasValidadas.every(item => item.validado == null)) {

            this.mostrarMensajeError('DEBE VERIFICAR LA INFORMACIÓN DE LA PERSONA');
            return true;
        }

        return false;
    }

    /**
   * Verifica si la validación de documentos falla.
   * Retorna true si hay algún error en la validación de los documentos, de lo contrario false.
   */
    private esValidacionDocumentosFallida(): boolean {
        this.acumularmensajes = false;

        if (this.resultadotarea == 'A') {
            for (const item of this.lregistros) {
                if (item.documento) {
                    if (this.verificarDocsRequisitosDocumentoExisteGestor(item)) {
                        this.mostrarmensajeRequisito(item);
                    }
                    continue;
                }

                if (item.mdatos.manejadocumento && item.requerido && this.estaVacio(item.cdocumento)) {
                    let mensaje = `ARCHIVO DEL GRUPO: ${this.lGruposTramitesDocumentos.find(o => o.pk === item.mdatos.cgruporequisito)?.nombre}, DOCUMENTO REQUERIDO: ${item.mdatos.ntipodocumento}`;

                    this.mostrarMensajeError(this.getMensajeDetallePersona(item, mensaje));
                    return true;
                }


                if (item.mdatos.manejadocumento && item.requerido && !item.mdatos.sesubioarchivo) {
                    let mensaje = `ARCHIVO DEL GRUPO: ${this.lGruposTramitesDocumentos.find(o => o.pk === item.mdatos.cgruporequisito)?.nombre}, DOCUMENTO REQUERIDO: ${item.mdatos.ntipodocumento}`;

                    this.mostrarMensajeError(this.getMensajeDetallePersona(item, mensaje));
                    return true;
                }

                if (item.requiereverificacion && item.mdatos.manejadocumento) {
                    if (item.cdocumento == null) {
                        item.mdatos.verificardoc = false;
                    }
                }


                if (this.verificarDocsRequisitos(item)) {
                    this.mostrarmensajeRequisito(item);
                    return true;
                }
            }

            const documentoInvalido = this.lregistros.find(o => o.esdocumentoinvalido);
            if (!this.estaVacio(documentoInvalido) && this.resultadotarea === 'A') {
                let mensaje = `EL GRUPO: ${this.lGruposTramitesDocumentos.find(o => o.pk === documentoInvalido.mdatos.cgruporequisito)?.nombre},  DOCUMENTO [${documentoInvalido.mdatos.ntipodocumento}] ESTA INVALIDADO. SOLO PUEDE CORREGIR LA TAREA`
                this.mostrarMensajeError(this.getMensajeDetallePersona(documentoInvalido, mensaje));
                return true;
            }
        }

        return false;
    }

    /**
   * Verifica si la validación de políticas falla.
   * Retorna true si hay algún error en la validación de las políticas, de lo contrario false.
   */
    private esValidacionPoliticasFallida(): boolean {
        this.lregistros.forEach(item => {
            if (!item.mdatos['manejadocumento'] && item.requiereverificacion && item.mdatos['permiteexcepcion']) {
                item.permiteexcepcion = item.mdatos['permiteexcepcion']
            }
        });

        const filtradoPoliticasAutorizacion = this.lregistros.filter(o => { return !o.mdatos['manejadocumento'] && !o.mdatos['automatico'] && (o.requiereverificacion && !o.verificado) });
        const filtradoPoliticasCorreccion = this.lregistros.filter(o => { return !o.mdatos['manejadocumento'] && o.mdatos['automatico'] && (o.requiereverificacion && !o.verificado) });

        if (this.resultadotarea == 'A') {
            if (filtradoPoliticasAutorizacion.length > 0) {
                //primer caso si no esta seleccionado permite excepcion debe validar todos los checks de politicas
                //segundo caso es verificar todos los checks excepto permitexcepcion
                if (filtradoPoliticasAutorizacion[0].mdatos['permiteexcepcion'] && this.estaVacio(this.ctareasiguiente)) {
                    this.mostrarMensajeWarn('SE DEBE AUTORIZAR GRUPO: ' + this.lGruposTramitesPoliticas.find(o => o.pk === filtradoPoliticasAutorizacion[0].mdatos['cgruporequisito'])?.nombre + ', POLÍTICA O SE REQUIERE LA VERIFICACIÓN: ' + filtradoPoliticasAutorizacion[0].mdatos['npolitica']);
                    return true;
                }

                const filtradoAutoAux = filtradoPoliticasAutorizacion.filter(item => !item.mdatos['permiteexcepcion']);
                if (filtradoAutoAux.length > 0) {
                    this.mostrarMensajeError('SE REQUIERE LA VERIFICACIÓN GRUPO: ' + this.lGruposTramitesPoliticas.find(o => o.pk === filtradoAutoAux[0].mdatos['cgruporequisito'])?.nombre + ', POLÍTICA: ' + filtradoAutoAux[0].mdatos['npolitica']);
                    return true;
                }
            }

            if (filtradoPoliticasCorreccion.length > 0) {
                if (this.estaVacio(this.ctareasiguiente)) {
                    if (filtradoPoliticasCorreccion[0].mdatos['permiteexcepcion']) {
                        this.mostrarMensajeWarn('SE DEBE CORREGUIR LA TAREA POR NO CUMPLIR GRUPO: ' + this.lGruposTramitesPoliticas.find(o => o.pk === filtradoPoliticasCorreccion[0].mdatos['cgruporequisito'])?.nombre + ', POLÍTICA: ' + filtradoPoliticasCorreccion[0].mdatos['npolitica']);
                        return true;
                    }

                    const filtradoCorrsAux = filtradoPoliticasCorreccion.filter(item => !item.mdatos['permiteexcepcion']);
                    if (filtradoCorrsAux.length > 0) {
                        this.mostrarMensajeWarn('SE DEBE CORREGUIR LA TAREA POR NO CUMPLIR GRUPO: ' + this.lGruposTramitesPoliticas.find(o => o.pk === filtradoCorrsAux[0].mdatos['cgruporequisito'])?.nombre + ', POLÍTICA: ' + filtradoCorrsAux[0].mdatos['npolitica']);
                        return true;
                    }
                }
            }
        }

        return false;
    }

    //Metodo que restaura el los datos al registro original
    restaurarDatosRegistroOriginal(larreglosOriginal: any[]) {
        this.lregistros.forEach((item, index) => {
            item.requiereverificacion = larreglosOriginal[index].requiereverificacion;
        });
    }


    getPoliticasPorGrupo(grupo: any) {
        return this.politicasPorGrupo.get(grupo.pk) || [];
    }

    llenarGrupoPoliticasDocumentos(gruposTotales: any[]) {
        this.lGruposTramitesPoliticas = gruposTotales.filter(o => o.tipogrupo === 'P');
        this.lGruposTramitesDocumentos = gruposTotales.filter(o => o.tipogrupo === 'D');
    }

    precargarRequisitosTareaGrupos() {
        //METODO MEJORADO PARA FILTRAR LOS DOCUMENTOS
        this.prepararDocumentosFiltrados();

        this.lGruposTramitesPoliticas.forEach(grupo => {
            this.politicasPorGrupo.set(grupo.pk, this.lpoliticas.filter(o => o.mdatos.cgruporequisito === grupo.pk));
        });
    }


    /**
 * Metodo que realiza la validacion para saltar las validaciones si no es digitalizacion y esta en el modulo 5
 * @returns {boolean} Retorna true si el modulo es 5 y la digitalizacion es false, en caso contrario retorna false
 */
    private saltaValidacionesSiNoEsDigitalizacion() {
        //Si el modulo es 5 que corresponde a vista, y la digitalizacion es true, entonces retorna false,
        //y se le obliga a realizar las validaciones, si no es modulo 5 se obliga a realizar las validaciones y se retorna false
        //si es modulo 5 y la digitalizacion es false, entonces retorna true y no se le obliga a realizar las validaciones
        if (!this.estaVacio(this.esDigitalizacionDeDocumentos) && typeof this.esDigitalizacionDeDocumentos == "boolean") {
            return !this.esDigitalizacionDeDocumentos;
        }

        return false;
    }

    /**
     * Método que verifica si existen documentos inválidos en la lista de registros.
     * Si encuentra un documento inválido y el resultado de la tarea es 'A', muestra un mensaje de error
     * e impide continuar con la operación. Además, establece los valores de 'registrorelacionado' y
     * 'DOCSALIASRELACIONADO' en el objeto `rqMantenimiento`.
     *
     * @param {any} rqMantenimiento - Objeto en el que se asignarán los registros relacionados y alias.
     * @returns {boolean} Retorna false si existe un documento inválido, en caso contrario retorna true.
     */
    private verificarDocumentosInvalidos(rqMantenimiento: any): boolean {
        const [filtrado] = this.lregistros.filter(o => o.esdocumentoinvalido);
        if (!this.estaVacio(filtrado) && this.resultadotarea == 'A') {
            let mensaje = 'EL DOCUMENTO [' + filtrado.mdatos['ntipodocumento'] + '] ESTA INVALIDADO. SOLO PUEDE CORREGIR LA TAREA';
            this.mostrarMensajeError(this.getMensajeDetallePersona(filtrado, mensaje));
            return false;
        }

        rqMantenimiento['registrorelacionado'] = this.componenteprincipal.lregistros.length > 0 ? this.componenteprincipal.lregistros[0] : null;
        rqMantenimiento['DOCSALIASRELACIONADO'] = this.componenteprincipal.alias;

        return true;
    }

    /**
   * Método crear una variable de validacion para verificar si se cargo correctamente los documentos.
   *
   */
    private precargarValidadorDocumentosCargados() {
        this.lrequisitos.forEach(requisito => requisito.mdatos.sesubioarchivo = (requisito?.cdocumento && requisito?.cdocumento != 0) ? true : false);
    }


    getOptions(event: any) {
        let index = event ? event.index : this.activeTabIndex;
        let tab = this.tabsTramiteRequisitos[index];
        let restaurar = event ? event.restaurar : false;

        if (tab) {
            switch (tab.ccatalogodetalle) {
                case TipoRequisitoEnum.CODEUDOR:
                    this.lopcionesDinamica = [];
                    this.lopcionesDinamica = this.filterSelectItems(this.lcodeudor);
                    this.cpersonaDinamica = this.cpersonacodeudor;
                    break;
                case TipoRequisitoEnum.GARANTIA:
                    this.lopcionesDinamica = [];
                    this.lopcionesDinamica = this.filterSelectItems(this.lgarante);
                    this.cpersonaDinamica = this.cpersonagarantia;
                    break;
                case TipoRequisitoEnum.COGARANTE:
                    this.lopcionesDinamica = [];
                    this.lopcionesDinamica = this.filterSelectItems(this.lcogarantes);
                    this.cpersonaDinamica = this.cpersonacogarante;
                    break;
                default:
                    this.cpersonaDinamica = null;
                    if (restaurar) {
                        this.activeTabIndex = index;
                        this.cpersonagarantia = null;
                        this.cpersonacogarante = null;
                    }
            }
            return this.lopcionesDinamica;
        }
    }

    filterSelectItems(lista: any[]): SelectItem[] {
        if (this.estaVacio(lista)) { return }
        return lista.map(obj => ({
            label: obj.mdatos.npersona,
            value: obj.pk.cpersona
        }));
    }

    fijarCpersona(event: any, ccatalogodetalle: any, tabindex: any) {
        switch (ccatalogodetalle) {
            case TipoRequisitoEnum.CODEUDOR:
                this.cpersonacodeudor = event.value;
                break;
            case TipoRequisitoEnum.GARANTIA:
                this.cpersonagarantia = event.value;
                break;
            case TipoRequisitoEnum.COGARANTE:
                this.cpersonacogarante = event.value;
                break;
            default:
            //EMPTY
        }

        //VERIFICAMOS Y ACTUALIZAMOS LA LISTA
        this.prepararDocumentosFiltrados();
        setTimeout(() => {
            this.cargarDocs(ccatalogodetalle, tabindex)
        }, 100);

    }

    //CARGA EL MAP CON LOS DATOS DE LA PERSONA TITULAR DE LA SOLICITUD POR DEFECTO
    cargarDocsPrincipal() {
        let indextabPrincipal = 0;
        const componenteEncontrado = this.tabTareaRequisitoComponent.find(itemComponent =>
            itemComponent.indextabdocs === indextabPrincipal && itemComponent.ccatalogodetalle === TipoRequisitoEnum.PRINCIPAL
        );

        if (componenteEncontrado) {
            if (componenteEncontrado.lGruposTramitesDocumentos.size > 0) {
                return;
            } else {
                componenteEncontrado.lGruposTramitesDocumentos = this.getDocumentosFiltrados(TipoRequisitoEnum.PRINCIPAL, null);
            }
        }
    }

    //EVALUA Y OBTIENE LOS REGISTROS SEGUN LA PERSONA Y EL TIPO DE REQUISITO
    cargarDocs(ccatalogodetalle: string, indextab: number) {
        const componenteEncontrado = this.tabTareaRequisitoComponent.find(itemComponent =>
            itemComponent.indextabdocs === indextab && itemComponent.ccatalogodetalle === ccatalogodetalle && itemComponent.cpersonaDinamica === this.cpersonaDinamica
        );

        if (componenteEncontrado) {
            //LIMPIAMOS LOS REGISTROS ANTERIORES
            componenteEncontrado.lGruposTramitesDocumentos = new Map();

            const documentosFiltrados = this.getDocumentosFiltrados(ccatalogodetalle, this.cpersonaDinamica);

            if (documentosFiltrados.size > 0) {
                componenteEncontrado.lGruposTramitesDocumentos = documentosFiltrados;
            }
        }
    }

    getDocumentosFiltrados(catalogoDetalle: string, personaDinamica: string): Map<string, any[]> {
        const claveCompuesta = this.getclaveCompuesta(catalogoDetalle, personaDinamica);
        const documentosPorGrupo = this.docsRequisitosPorPersona.get(claveCompuesta);
        return documentosPorGrupo || new Map();
    }

    prepararDocumentosFiltrados() {
        if (this.activeTabIndex !== undefined && this.tabsTramiteRequisitos.length > 0) {
            const tab = this.tabsTramiteRequisitos[this.activeTabIndex];
            const claveCompuesta = this.getclaveCompuesta(tab.ccatalogodetalle, this.cpersonaDinamica);

            if (this.docsRequisitosPorPersona.has(claveCompuesta)) {
                return true;
            }

            let documentosPorPersonaGrupo: Map<string, any[]> = new Map();


            if (tab.ccatalogodetalle !== TipoRequisitoEnum.PRINCIPAL) {
                if (!this.estaVacio(this.cpersonaDinamica)) {

                    this.lGruposTramitesDocumentos.forEach(grupo => {

                        const documentosFiltrados = this.lrequisitos.filter(o => o.mdatos.cgruporequisito === grupo.pk && o.catalogodetalletiporelacion === tab.ccatalogodetalle && o.cpersona === this.cpersonaDinamica);

                        if (documentosFiltrados.length > 0) {
                            documentosPorPersonaGrupo.set(grupo.pk + '/' + grupo.nombre, documentosFiltrados);
                        }
                    });

                    if (documentosPorPersonaGrupo.size > 0) {
                        this.docsRequisitosPorPersona.set(claveCompuesta, documentosPorPersonaGrupo);
                    }
                }
            } else {
                this.lGruposTramitesDocumentos.forEach(grupo => {
                    const documentosFiltrados = this.lrequisitos.filter(o => o.mdatos.cgruporequisito === grupo.pk && o.catalogodetalletiporelacion === tab.ccatalogodetalle);

                    if (documentosFiltrados.length > 0) {
                        documentosPorPersonaGrupo.set(grupo.pk + '/' + grupo.nombre, documentosFiltrados);
                    }
                });

                if (documentosPorPersonaGrupo.size > 0) {
                    this.docsRequisitosPorPersona.set(claveCompuesta, documentosPorPersonaGrupo);

                    setTimeout(() => {
                        this.cargarDocsPrincipal();
                    }, 100);
                }
            }
        }
    }

    getclaveCompuesta(catalogoDetalle: string, personaDinamica: string): string {
        return `${catalogoDetalle}-${personaDinamica || 0}`;
    }

    getMensajeDetallePersona(requisito: any, mensaje: any): string {
        //AGREGA LOS DATOS INFORMATIVOS DE LA PERSONA
        if (requisito.mdatos?.nidentificacion && requisito.mdatos?.npersona && !this.estaVacio(requisito.mdatos.nidentificacion) && !this.estaVacio(requisito.mdatos.npersona)) {
            return mensaje += ` PERSONA: ${requisito.mdatos.nidentificacion} ${requisito.mdatos.npersona}`;
        } else {
            return mensaje
        }
    }

}
