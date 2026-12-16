import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input, SimpleChanges } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { DocsTareaRequisitosComponent } from '@cima/modulos/documentos/util/docstbpmrequisitos/doctarearequisitos/componentes/docsTareaRequisitos.component';
import { DocsTramiteRequisitosComponent } from '@cima/modulos/documentos/util/docstbpmrequisitos/doctramitesrequisitos/componentes/docsTramiteRequisitos.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectButtonModule } from 'primeng/selectbutton';
import { PanelModule } from 'primeng/panel';
import { DocsTareaRequisitosModule } from '@cima/modulos/documentos/util/docstbpmrequisitos/doctarearequisitos/docsTareaRequisitos.module';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { DocsTramiteRequisitosModule } from '@cima/modulos/documentos/util/docstbpmrequisitos/doctramitesrequisitos/docsTramiteRequisitos.module';

@Component({
    selector: 'app-tramite-datos',
    templateUrl: 'tramiteDatos.html',
    standalone: true,
    imports: [SharedModule, SelectButtonModule, PanelModule, DocsTareaRequisitosModule, ScrollPanelModule, DocsTramiteRequisitosModule]
})
export class TramiteDatosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('tarearequisitos', { static: true })
    docsTareaRequisitosComponent: DocsTareaRequisitosComponent;

    @ViewChild('requisitosproceso', { static: true })
    docsRequisitosProcesoComponent: DocsTareaRequisitosComponent;

    @ViewChild(DocsTramiteRequisitosComponent, { static: true })
    docsTramiteRequisitosComponent: DocsTramiteRequisitosComponent;

    public componentehijotramite: BaseComponent;

    //Variable que indica si los documentos son digitalizados
    @Input() esDigitalizacionDeDocumentos: any = null;

    @Output() eventoFin = new EventEmitter();
    @Output() eventoConsulta = new EventEmitter();
    @Output() eventoRequisitosCargados = new EventEmitter();


    @Input()
    componentepadre: BaseComponent;


    public laccionestarea: SelectItem[] = [];

    public lautorizaciones: SelectItem[] = [{ label: "...", value: null }];
    public lcorrecciones: SelectItem[] = [{ label: "...", value: null }];
    listaItemsComentarios: SelectItem[] = [{ label: "...", value: null }];

    public lcomentarios: any;

    public lnodos: any;

    public mostrarComentarios = false;

    public mostrarEjecucionTarea = false;

    public mostrarTareaDocumentos = false;

    public mostrarProcesoDocumentos = false;

    public mostrarTramiteDocumentos = false;

    public esdocsporproducto = false;

    public lpasos = [];

    public pasoactual = 0;

    private tramitetarea: any;

    public mostrarInformacionTramite = false;

    public claseCompleta = 'border border-green-500 p-3 bg-slate-100 flex flex-col md:flex-row items-center z-10';
    public claseActual = 'border-2 border-blue-500 p-3 bg-slate-100 flex flex-col md:flex-row items-center z-10';
    public clasePorCompletar = 'border border-gray-300 p-3 bg-gray-50 flex flex-col md:flex-row items-center z-10';

    public classCuaComp = 'bg-green-500 tbg-zinc-200 flex items-center justify-center rounded-full';
    public classCuaActu = 'bg-slate-100 text-blue-500 border-blue-500 border-2 rounded-full flex items-center justify-center';
    public classCuaPorComp = 'bg-slate-100 text-gray-500 border-gray-500 border-2 rounded-full flex items-center justify-center';

    public classIconComp = 'pi pi-check';

    public classItem = 'relative md:mr-7 py-4';
    public classUltimoItem = 'relative py-4';

    public classTitulo = 'text-gray-900 font-medium mb-1';
    public classActTiulo = 'text-blue-500 font-medium mb-1';

    // ESTILO SIN TEXTO
    public claseCompletaSinTexto = 'border border-green-500 p-3 bg-slate-100 flex flex-col items-center z-10';
    public claseActualSinTexto = 'border-2 border-blue-500 p-3 bg-slate-100 flex flex-col items-center z-10';
    public clasePorCompletarSinTexto = 'border border-gray-300 p-3 bg-gray-50 flex flex-col items-center z-10';

    //Validaciones para la verificacion de la persona
    @Input() personasVerificacion: any;

    //Instruccion Operativa
    instruccionoperativa: String = '';

    verificarTramiteDocumentos: boolean = false;
    validaInformacionTarea: boolean = false;

    bpmMensajeInfo: string = "";
    readonly CODEUDOR = 1;
    readonly GARANTIA = 2;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'TAREADESCRIPCION', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    //Se crea para que oiga los cambios por cada emision del input personasVerificacion
    ngOnChanges(changes: SimpleChanges) {
        if (!this.estaVacio(changes?.personasVerificacion?.currentValue)) {
            this.validarComentarios({ value: this.bpmresultadotarea });
        }
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {

    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }

        if (!this.estaVacio(resp.TBPMTAREAREQUISITOS) || !this.estaVacio(resp.TBPMTRAMITEREQUISITOS) || !this.estaVacio(resp.TBPMREQUISITOSPROCESO)) {
            this.docsTareaRequisitosComponent.postQuery(resp);
            this.docsTramiteRequisitosComponent.postQuery(resp);
            this.docsRequisitosProcesoComponent.postQuery(resp);
        }

        if (!this.estaVacio(resp.TAREADESCRIPCION)) {

            super.postQueryEntityBean(resp);

            this.enproceso = false;

            this.lpasos = []

            this.pasoactual = resp.TAREADESCRIPCION.orden;
            this.verificarTramiteDocumentos = resp.TAREADESCRIPCION.verificatramitedocs;
            this.validaInformacionTarea = resp.TAREADESCRIPCION.validainfotarea;
            //Primero eliminamos los duplicados de los pasos anteriores
            const lPasosAnteriores = this.ordernarTareas(resp.TAREADESCRIPCION.lPasosAnteriores);
            const lPasosFiltrados = this.eliminarTareasNoDefinidas(resp.TAREADESCRIPCION.lpasos);
            const unificarPasos = this.eliminarTareasDuplicadas([...lPasosAnteriores, ...lPasosFiltrados]);
            this.lpasos = unificarPasos
                .map((o: any, index: number) => {
                    return {
                        orden: o.orden,
                        label: o.nombre,
                        anterior: (this.pasoactual == o.orden) ? index - 1 : -2,
                        complete: (resp.TAREADESCRIPCION.orden > o.orden) ? true : false,
                        siguiente: (this.pasoactual == o.orden) ? index + 1 : -2,
                    }
                });
            let [regPasoActual] = this.lpasos.filter(o => { return this.pasoactual == o.orden })

            if (this.estaVacio(regPasoActual)) return;

            this.lpasos = [...this.lpasos.map((o: any, index: number) => {
                return {
                    orden: o.orden,
                    label: o.label,
                    mostraranterior: index == regPasoActual.anterior,
                    anterior: o.anterior,
                    complete: o.complete,
                    mostrarsiguiente: index == regPasoActual.siguiente,
                    siguiente: o.siguiente,
                }
            })]

            //Aqui llamamos los catalogos solo cuando son necesarios y aprobados por la base
            const registro = resp.TAREADESCRIPCION
            if (!this.estaVacio(registro.esautorizar) && registro.esautorizar) {
                this.llenarListaAutorizacion(registro.TBPMTAREAAUTORIZACIONPARAM);
            }

            if (!this.estaVacio(registro.escorrecciones) && registro.escorrecciones) {
                this.llenarListaCorreccion(registro.TBPMTAREACORRECCIONPARAM);
            }

            this.laccionestarea = [];
            if (!this.estaVacio(this.registro.esaprobar) && this.registro.esaprobar) {
                this.laccionestarea.push({ label: 'APROBAR', value: 'A' });
            }
            if (!this.estaVacio(this.registro.esnegar) && this.registro.esnegar) {
                this.laccionestarea.push({ label: 'NEGAR', value: 'N' });
            }
            if (!this.estaVacio(this.registro.escorrecciones) && this.registro.escorrecciones) {
                this.laccionestarea.push({ label: 'CORRECCIONES', value: 'C' });
            }
        }

    }

    //Ejecuta el catalogo de grupos
    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaGrupos = super.crearConsulta('TbpmGrupoRequisitos', 'Y', 't.pk', null, null, null);
        consultaGrupos.cantidad = 200;
        this.addConsultaCatalogos('GRUPOSREQUISITOS', consultaGrupos, null, null, null);


        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp: any) {
        if (resp.GRUPOSREQUISITOS) {
            this.docsTareaRequisitosComponent.llenarGrupoPoliticasDocumentos(resp.GRUPOSREQUISITOS);
            this.docsTramiteRequisitosComponent.llenarGrupoPoliticasDocumentos(resp.GRUPOSREQUISITOS);
            this.docsRequisitosProcesoComponent.llenarGrupoPoliticasDocumentos(resp.GRUPOSREQUISITOS);
        }
    }

    consultaComentarios(soloConsulta: boolean = false) {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'TRAMITE-COMENTARIOS-TAREA';
        rqConsulta.idtramite = this.tramitetarea.idtramite;
        rqConsulta.cmodulo = 20;
        rqConsulta.ctransaccion = 15;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_TRAMITES_API })
            .subscribe({
                next: resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lcomentarios = resp.COMENTARIOS;

                    if (!soloConsulta) {
                        this.mostrarComentarios = true;
                    }

                    // this.llenarCatalogoComentarios(resp.COMENTARIOS);

                }, error: error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    public mostrarDocumentosPorTarea() {
        this.limpiarMensajes();
        setTimeout(() => {
            this.mostrarTareaDocumentos = true;
        }, 100)
    }

    public mostrarDocumentosPorTramite() {
        this.limpiarMensajes();
        setTimeout(() => {
            this.mostrarTramiteDocumentos = true;
        }, 100)
    }

    public mostrarDocumentosPorProceso() {
        this.limpiarMensajes();
        setTimeout(() => {
            this.mostrarProcesoDocumentos = true;
        }, 100)
    }



    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    public confirmarEjecucionTarea() {
        this.docsTareaRequisitosComponent.resultadotarea = this.bpmresultadotarea;
        this.docsTramiteRequisitosComponent.resultadotarea = this.bpmresultadotarea;
        this.docsRequisitosProcesoComponent.resultadotarea = this.bpmresultadotarea;
        this.mostrarEjecucionTarea = false;
        this.eventoFin.emit({ resultado: true });
    }

    public cancelarEjecucionTarea() {
        this.bpmresultadotarea = null;
        this.bpmcomentario = null;
        this.instruccionoperativa = null;
        this.mostrarEjecucionTarea = false;
        this.eventoFin.emit({ resultado: false });
    }

    public llamarBuzon() {
        const queryParams = { bpmtareacompleta: JSON.stringify({ idflujo: this.componenteprincipal.idflujo, idtarea: this.componenteprincipal.idtarea }) };
        this.appService.cargarBuzon(null, this.tabid, queryParams);
    }

    public initTramite(route: ActivatedRoute, componentepadre, componenteprincipal) {
        this.componentehijotramite = componentepadre;
        this.componenteprincipal = componenteprincipal;
        route['queryParams'].subscribe((p: any) => {
            // Si no es el mismo tab no hace nada
            if (!this.esTabActual()) {
                return;
            }
            if (p.tramite) {
                this.tramitetarea = JSON.parse(p.tramite);
                this.mfiltros.pk_ctarea = this.tramitetarea.idtarea;
                this.componenteprincipal.mcampos.idtarea = this.tramitetarea.idtarea;
                this.componenteprincipal.mcampos.idtramite = this.tramitetarea.idtramite;
                this.componenteprincipal.mcampos.ctipotarea = this.tramitetarea.ctipotarea;
                this.componentehijotramite.mfiltros = this.tramitetarea.mfiltros;
                this.consultarTramite();
                //Consulta los comentarios solo para la transaccion 455
                if (this.tran === 455) {
                    this.consultaComentarios(true);
                }
            }
        });
    }

    public initDocumentosRequisitos(componenteprincipal: any) {
        this.crearDtoConsultaRequisitos(componenteprincipal);
        super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
    }


    private crearDtoConsultaRequisitos(componenteprincipal: any) {
        let solicitud = this.componenteprincipal.lregistros.length > 0 ? this.componenteprincipal.lregistros[0] : null;
        this.rqConsulta.CODIGOCONSULTA = 'REQUISITOSPARAM';
        this.rqConsulta.cmodulo = '20';
        this.rqConsulta.ctransaccion = '14';
        this.rqConsulta.CODMODULOORIGEN = this.mod;
        this.rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        this.rqConsulta.ctarea = this.tramitetarea.ctipotarea;

        this.docsTareaRequisitosComponent.tramitetarea = this.tramitetarea;
        this.docsTareaRequisitosComponent.solicitudReg = solicitud;
        this.docsTareaRequisitosComponent.componenteprincipal = componenteprincipal;

        this.docsTramiteRequisitosComponent.tramitetarea = this.tramitetarea;
        this.docsTramiteRequisitosComponent.solicitudReg = solicitud;
        this.docsTramiteRequisitosComponent.componenteprincipal = componenteprincipal;

        this.docsRequisitosProcesoComponent.tramitetarea = this.tramitetarea;
        this.docsRequisitosProcesoComponent.componenteprincipal = componenteprincipal;

        const contarearequisitos = this.docsTareaRequisitosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.docsTareaRequisitosComponent.alias, contarearequisitos);

        const contramiterequisitos = this.docsTramiteRequisitosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.docsTramiteRequisitosComponent.alias, contramiterequisitos);

        const conRequisitosProceso = this.docsRequisitosProcesoComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.docsRequisitosProcesoComponent.alias, conRequisitosProceso);
    }

    private consultarTramite() {
        this.rqConsulta.CODIGOCONSULTA = 'TAREA-INFO-TRAMITE';
        this.rqConsulta.cmodulo = '20';
        this.rqConsulta.ctransaccion = '14';
        this.rqConsulta.idtarea = this.mfiltros.pk_ctarea;

        super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
        this.eventoConsulta.emit();
    }

    public previoGrabarTramite(rqMantenimiento: any): any {
        rqMantenimiento.idtarea = this.tramitetarea.idtarea;
        rqMantenimiento.idtramite = this.tramitetarea.idtramite;
        rqMantenimiento.resultadotarea = this.bpmresultadotarea;
        rqMantenimiento.comentariotarea = this.bpmcomentario;
        rqMantenimiento.instruccionoperativa = this.instruccionoperativa;
        rqMantenimiento.esflujo = true;
        rqMantenimiento.ctareasiguiente = null;
        if (this.bpmresultadotarea == 'A') {
            rqMantenimiento.ctareasiguiente = this.mcampos.ctareaautorizacion ? {
                ctarea: this.mcampos.ctareaautorizacion.ctarea,
                ctareadestino: this.mcampos.ctareaautorizacion.ctareadestino,
                ctareaproxima: this.mcampos.ctareaautorizacion.ctareaproximo,
                ctramite: this.mcampos.ctareaautorizacion.ctramite
            } : null;
        }

        if (this.bpmresultadotarea == 'C') {
            rqMantenimiento.ctareasiguiente = this.mcampos.ctareacorreccion;
        }

        return rqMantenimiento;
    }


    public getValidarRequisitos(component?: BaseComponent, rqMantenimiento?: any): boolean {
        if (this.docsTareaRequisitosComponent.resultadotarea === 'N') {
            return true;
        }

        if (!this.docsTareaRequisitosComponent.precommitDocumentos(rqMantenimiento)) {
            return false
        }
        component.addMantenimientoPorAlias(this.docsTareaRequisitosComponent.alias, this.docsTareaRequisitosComponent.getMantenimiento(100));

        if (this.verificarTramiteDocumentos) {
            if (!this.docsTramiteRequisitosComponent.precommitDocumentos(rqMantenimiento)) {
                return false;
            }
            component.addMantenimientoPorAlias(this.docsTramiteRequisitosComponent.alias, this.docsTramiteRequisitosComponent.getMantenimiento(101));
        }

        if (this.validaInformacionTarea) {
            let verificando: boolean = this.docsRequisitosProcesoComponent.precommitDocumentos(rqMantenimiento);
            if (!verificando) {
                return false;
            }
            component.addMantenimientoPorAlias(this.docsRequisitosProcesoComponent.alias, this.docsRequisitosProcesoComponent.getMantenimiento(102));
        }

        return true;
    }

    // public getComponenteDocumentos() {
    //     if (this.componentedocs.resultadotarea === 'N') {
    //         return null;
    //     }
    //     this.componentedocs.esform = false;
    //     this.componentedocs.verificaValidacionForm = false;
    //     return this.componentedocs;
    // }

    public procesarPostCommit(resp: any) {
        if (resp.cod === 'OK') {
            if (!this.estaVacio(this.bpmresultadotarea)) {
                this.bpmMostrarDialogoExito = true;
            }
            switch (this.bpmresultadotarea) {
                case "A":
                    this.bpmMensajeFin = (this.estaVacio(this.registro.msgaprobar)) ? "" : this.registro.msgaprobar;
                    break;
                case "N":
                    this.bpmMensajeFin = (this.estaVacio(this.registro.msgnegar)) ? "" : this.registro.msgnegar;
                    break;
                case "C":
                    this.bpmMensajeFin = (this.estaVacio(this.registro.msgcambiar)) ? "" : this.registro.msgcambiar;
                    break;
                default:
                    this.bpmMensajeFin = "";
                    break;
            }

            if (resp.msgbpm !== undefined && resp.msgbpm !== null) {
                this.bpmMensajeFin = resp.msgbpm;
            }

            if (resp.msgbpminfo !== undefined && resp.msgbpminfo !== null) {
                this.bpmMensajeInfo = resp.msgbpminfo;
            }


            this.bpmMensajeExito = this.bpmMensajeFin == "" ? 'TAREA FINALIZADA CON ÉXITO' : "";
        }
    }

    public mostrarInfoTramite() {
        this.mostrarInformacionTramite = !this.mostrarInformacionTramite;
    }

    llenarListaAutorizacion(lista: any[]) {
        if (this.lautorizaciones.length > 1) {
            this.lautorizaciones = [{ label: "...", value: null }];
        }
        lista.forEach((element: any) => {
            const pkClone = { ...element.pk, ctareadestino: element.ctareadestino };
            this.lautorizaciones.push({ label: element.nombre, value: pkClone });
        });
    }

    llenarListaCorreccion(lista: any[]) {
        if (this.lcorrecciones.length > 1) {
            this.lcorrecciones = [{ label: "...", value: null }];
        }
        lista.forEach((element: any) => {
            const pkClone = { ...element.pk, ctareadestino: element.ctareadestino };
            this.lcorrecciones.push({ label: element.nombre, value: pkClone });
        });
    }


    mostrarTextoTarea(paso: any) {
        return paso.mostraranterior || paso.mostrarsiguiente || paso.orden == this.pasoactual;
    }

    // Metodo para mostrar los comentarios para la verificacion de la persona, y sea de tipo correguir
    validarComentarios(event: any) {
        if (event?.value === 'C' && this.tran === 450 && this.mod === 7) {
            //Logica para mostrar los comentarios
            if (this.estaVacio(this.personasVerificacion)) {
                this.bpmcomentario = 'Sin validación de la información de la persona';
                return;
            }

            const diccionariotitulos = this.personasVerificacion.diccionariotitulos;
            const relaciones = this.personasVerificacion.relaciones;
            const personasValidadas = this.personasVerificacion.personasValidadas;
            if (personasValidadas?.length === 0) {
                this.cargartodoslosmensajes(diccionariotitulos, relaciones);
                return;
            }

            //Como ya tiene las personas validadas, se realiza la logica sobre ellas
            this.cargarMensajes(diccionariotitulos, relaciones, personasValidadas);
        }
    }

    cargartodoslosmensajes(diccionariotitulos: any, relaciones: any) {
        let mensajes: string = "";
        for (const rel in relaciones) {
            if (relaciones.hasOwnProperty(rel)) {
                for (let key in diccionariotitulos) {
                    if (diccionariotitulos.hasOwnProperty(key)) {
                        let value = diccionariotitulos[key];
                        mensajes += `${rel} - Sin validación de ${value}\n`;
                    }
                }
            }
        }

        this.bpmcomentario = mensajes;

    }

    cargarMensajes(diccionariotitulos: any, relaciones: any, personasValidadas: any[]) {
        let mensajes: string = "";

        // Iterar sobre todas las relaciones definidas
        for (const rel in relaciones) {
            if (relaciones.hasOwnProperty(rel)) {
                // Verificar si hay un objeto correspondiente en personasValidadas
                const personaValidada = personasValidadas.find((element: any) => element?.relacion === rel);

                if (!personaValidada) {
                    // Generar mensajes generales si no hay objeto para esta relación
                    for (let key in diccionariotitulos) {
                        if (diccionariotitulos.hasOwnProperty(key)) {
                            let value = diccionariotitulos[key];
                            mensajes += `${rel} - Sin validación de ${value}\n`;
                        }
                    }
                } else {
                    // Verificar los registros de la personaValidada
                    const lregistros = personaValidada.lregistros;
                    lregistros.forEach((element: any) => {
                        if (!element.verificado) {
                            mensajes += `${rel} - Sin validación de ${diccionariotitulos[element.cnivel]}\n`;
                        }
                    });
                }
            }
        }

        this.bpmcomentario = mensajes;
    }

    /**
     * Metodo para ordernar los registros de una lista
     * @param list Lista de tareas anteriores que devuelve la base de datos
     * @returns
     */
    ordernarTareas(list: any[]) {
        return list.sort((a, b) => a.orden - b.orden);
    }

    /**
     * Metodo para eliminar registros duplicados de uan lista
     * @param list Lista de tareas anteriores que devuelve la base de datos
     * @returns
     */
    eliminarTareasDuplicadas(list: any[]) {
        return list.filter((objeto, index, self) =>
            index === self.findIndex((t) => (
                t.pk === objeto.pk // Suponiendo que 'id' es el identificador único de tus objetos
            ))
        );
    }

    /**
     * Metodo para eliminar registros que no estan marcados por default de una lista de tareas actuales
     * @param list Lista de tareas mayores a la tarea actual que devuelve la base de datos
     * @returns
     */
    eliminarTareasNoDefinidas(list: any[]) {
        return list.filter(paso => {
            if (paso.mostrarpordefault) {
                return true;
            } else if (paso.mostrarpordefault === null || paso.mostrarpordefault === false) {
                // Si 'mostrarpordefault' es null o false, verificar si 'ctarea' es igual a 'paso.ctarea'
                return paso.orden === this.pasoactual;
            } else {
                return false;
            }
        })
    }


    //NEUVA IMPLEMENTACION DE MANEJO DE DOCUMENTOS
    ejecutarMantenimientoTramiteRequisitos(registro: any, csolicitud: number, componenteprincipal: any, eliminar: boolean = false) {
        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = '20';
        this.rqMantenimiento.ctransaccion = '1063';
        this.rqMantenimiento.csolicitud = csolicitud;

        this.rqMantenimiento.ctramite = this.tramitetarea.ctipotramite;
        this.rqMantenimiento.idtramite = this.tramitetarea.idtramite;

        this.rqMantenimiento.ctarea = this.tramitetarea.ctipotarea;
        this.rqMantenimiento.idtramitetarea = this.tramitetarea.idtarea;

        this.rqMantenimiento.cpersona = registro.pk.cpersona;
        this.rqMantenimiento.crelacionpersona = registro.crelacion;
        this.rqMantenimiento.eliminar = eliminar;

        this.appService.dtoServicios.ejecutarRestMantenimiento(this.rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_TRAMITES_API })
            .subscribe({
                next: (resp) => {
                    if (resp.cod === 'OK') {
                        //VARIABLE QUE INDICA SI SE CREARON REQUISITOS
                        if (resp.ESTADOREQUISITOS) {
                            //ACTUALIZAR LISTA OPCIONES DINAMICAS
                            let event: any = eliminar ? { index: 0, restaurar: true } : null;
                            this.docsTareaRequisitosComponent.getOptions(event);
                            this.docsTramiteRequisitosComponent.getOptions(event);
                            this.docsRequisitosProcesoComponent.getOptions(event);
                            //ACTUALIZAR LISTA REQUISITOS COMPLETO Y LISTA DE PERSONAS
                            this.initDocumentosRequisitos(componenteprincipal);
                            this.eventoRequisitosCargados.emit({ recargar: true });
                        }
                    }
                },
                error: (error) => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            });
    }

    actualizarListas(event: any) {
        this.limpiarListas();

        const codeudorFiltrado = this.filtrarPorTipoRequisito(event.listaPersonaRelacion, this.CODEUDOR);
        this.actualizarListasCodeudor(codeudorFiltrado)

        const garanteFiltrado = this.filtrarPorTipoRequisito(event.listaPersonaRelacion, this.GARANTIA);
        this.actualizarListasGarante(garanteFiltrado)

        let cogaranteFiltrado = this.filtrarPorTipoRequisito(event.listaPersonaRelacion, this.GARANTIA);
        cogaranteFiltrado = cogaranteFiltrado.filter((cogarante: any) => {
            return !this.estaVacio(cogarante.mdatos.cpersonavinculadaconyuge);
        }).map((cogarante: any) => {
            return {
                mdatos: {
                    npersona: cogarante.mdatos.ncogarante,
                    nrelacion: "COGARANTE",
                },
                pk: {
                    cpersona: cogarante.mdatos.cpersonavinculadaconyuge,
                    csolicitud: cogarante.pk.csolicitud,
                    ccompania: cogarante.pk.ccompania,
                }
            }
        });
        this.actualizarListasCogarante(cogaranteFiltrado)
    }

    filtrarPorTipoRequisito(listaPersonaRelacion: any[], tipo: number) {
        return listaPersonaRelacion.filter(documento => documento.crelacion === tipo);
    }

    limpiarListas() {
        this.docsTareaRequisitosComponent.lcodeudor = [];
        this.docsTramiteRequisitosComponent.lcodeudor = [];
        this.docsRequisitosProcesoComponent.lcodeudor = [];

        this.docsTareaRequisitosComponent.lgarante = [];
        this.docsTramiteRequisitosComponent.lgarante = [];
        this.docsRequisitosProcesoComponent.lgarante = [];

        this.docsTareaRequisitosComponent.lcogarantes = [];
        this.docsTramiteRequisitosComponent.lcogarantes = [];
        this.docsRequisitosProcesoComponent.lcogarantes = [];
    }

    actualizarListasCodeudor(codeudorFiltrado: any) {
        this.docsTareaRequisitosComponent.lcodeudor = codeudorFiltrado;
        this.docsTramiteRequisitosComponent.lcodeudor = codeudorFiltrado;
        this.docsRequisitosProcesoComponent.lcodeudor = codeudorFiltrado;
    }

    actualizarListasGarante(garanteFiltrado: any) {
        this.docsTareaRequisitosComponent.lgarante = garanteFiltrado;
        this.docsTramiteRequisitosComponent.lgarante = garanteFiltrado;
        this.docsRequisitosProcesoComponent.lgarante = garanteFiltrado;
    }

    actualizarListasCogarante(cogaranteFiltrado: any) {
        this.docsTareaRequisitosComponent.lcogarantes = cogaranteFiltrado;
        this.docsTramiteRequisitosComponent.lcogarantes = cogaranteFiltrado;
        this.docsRequisitosProcesoComponent.lcogarantes = cogaranteFiltrado;
    }

    llenarCatalogoComentarios(comentarios: any[]) {
        this.listaItemsComentarios = [{ label: "Revise los comentarios", value: null }];
        comentarios.forEach((element: any) => {
            this.listaItemsComentarios.push({ label: element.comentario, value: element });
        });
    }

    resetearAccordionDefault() {
        this.docsTareaRequisitosComponent?.resetearAccordion();
        this.docsTramiteRequisitosComponent?.resetearAccordion();
        this.docsRequisitosProcesoComponent?.resetearAccordion();
    }

    activarAccordionDefault() {
        this.docsTareaRequisitosComponent?.activarAccordion();
        this.docsTramiteRequisitosComponent?.activarAccordion();
        this.docsRequisitosProcesoComponent?.activarAccordion();
    }

}
