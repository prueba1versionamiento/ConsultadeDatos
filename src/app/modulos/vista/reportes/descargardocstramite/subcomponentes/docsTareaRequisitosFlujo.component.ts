import { Component, OnInit, AfterViewInit, ViewChild, Input, SimpleChanges, QueryList, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { TipoRequisitoEnum } from '@cima/modulos/documentos/util/docstbpmrequisitos/utilDocsRequisitos/enum/tiporequisito.enum';
import { TabDocsRequisitoComponent } from '@cima/modulos/documentos/util/docstbpmrequisitos/utilDocsRequisitos/componentes/tabdocsrequisitos';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { UtilDocsRequisitoModule } from '@cima/modulos/documentos/util/docstbpmrequisitos/utilDocsRequisitos/utilDocsRequisito.module';
import { CardModule } from 'primeng/card';

@Component({
    selector: 'app-docs-tarea-requisitos-flujo',
    templateUrl: 'docsTareaRequisitosFlujo.html',
    standalone: true,
    imports: [SharedModule, UtilDocsRequisitoModule, CardModule],
})
export class DocsTareaRequisitosFlujoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChildren(TabDocsRequisitoComponent) tabTareaRequisitoComponent: QueryList<TabDocsRequisitoComponent>;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input() verificarinformacion: any = null;

    public tramitetarea: any = {};

    public resultadotarea = null;

    public mostrardescarga = false;

    public tabsTareaRequisitos: any[] = [];

    lGruposTramitesDocumentos: any[] = [];

    //Maps para precargar la info de las politicas y documentos
    docsRequisitosPorPersona: Map<string, Map<string, any[]>> = new Map();
    politicasPorGrupo: Map<number, any[]> = new Map();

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
        super(router, appService, 'ABSTRACT', 'TBPMREQUISITOSPROCESO', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.cdetalleprincipal = TipoRequisitoEnum.PRINCIPAL;
    }

    ngAfterViewInit() {

    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }


    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'REQUISITOSTAREATRAMITE';
        this.rqConsulta.cmodulo = '20';
        this.rqConsulta.ctransaccion = '14';
        this.rqConsulta.CODMODULOORIGEN = this.mod;
        this.rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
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
            this.cpersonacogarante = null;

            this.tabsTareaRequisitos = resp.TIPOREQUISITOSPROCESO;
            this.precargarValidadorDocumentosCargados();
            this.precargarRequisitosTareaGrupos();
        }
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public crearDtoMantenimiento() {
    }

    public postCommit(resp: any) {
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

        this.lGruposTramitesDocumentos = gruposTotales.filter(o => o.tipogrupo === 'D');
    }

    precargarRequisitosTareaGrupos() {
        //METODO MEJORADO PARA FILTRAR LOS DOCUMENTOS
        this.prepararDocumentosFiltrados();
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
        this.lregistros.forEach(requisito => requisito.mdatos.sesubioarchivo = (requisito?.cdocumento && requisito?.cdocumento != 0) ? true : false);
    }

    //METODOS PARA EL USO DE TABS HASTA EL MOMENTO FABRICA DE CREDITOS
    getOptions(event: any) {
        let index = event ? event.index : this.activeTabIndex;
        let tab = this.tabsTareaRequisitos[index];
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
                console.log('DOCUMENTOS PRINCIPALES YA CARGADOS');
                return;
            } else {
                console.log('CARGANDO DOCUMENTOS PRINCIPALES');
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
        if (this.activeTabIndex !== undefined && !this.estaVacio(this.tabsTareaRequisitos) && this.tabsTareaRequisitos.length > 0) {
            const tab = this.tabsTareaRequisitos[this.activeTabIndex];
            const claveCompuesta = this.getclaveCompuesta(tab.ccatalogodetalle, this.cpersonaDinamica);

            if (this.docsRequisitosPorPersona.has(claveCompuesta)) {
                return true;
            }

            let documentosPorPersonaGrupo: Map<string, any[]> = new Map();


            if (tab.ccatalogodetalle !== TipoRequisitoEnum.PRINCIPAL) {
                if (!this.estaVacio(this.cpersonaDinamica)) {

                    this.lGruposTramitesDocumentos.forEach(grupo => {

                        const documentosFiltrados = this.lregistros.filter(o => o.mdatos.cgruporequisito === grupo.pk && o.catalogodetalletiporelacion === tab.ccatalogodetalle && o.cpersona === this.cpersonaDinamica);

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
                    const documentosFiltrados = this.lregistros.filter(o => o.mdatos.cgruporequisito === grupo.pk && o.catalogodetalletiporelacion === tab.ccatalogodetalle);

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
