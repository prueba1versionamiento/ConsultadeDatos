import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { ConfirmationService } from 'primeng/api';
import { PersonaComentarioComponent } from '../../creacionnaturales/submodulos/comentario/componentes/_personaComentario.component';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';


@Component({
    selector: 'app-eliminar-comentario',
    templateUrl: 'eliminarComentario.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, PersonaComentarioComponent, DocsTransaccionModule],
})
export class EliminarComentarioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaComentarioComponent, { static: true })
    personaComentarioComponent: PersonaComentarioComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(ValidacionListasNegrasComponent, { static: true })
    private validalistasnegras: ValidacionListasNegrasComponent;
    public listasnegras: any = [];

    public totalActualiza: any;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'ELIMINARCOMENTARIO', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
        this.personaComentarioComponent.verificaValidacionForm = false;
        this.route['queryParams'].subscribe((p: any) => {
            if (!this.esTabActual()) {
                return;
            }
            if (!this.estaVacio(p.cpersona)) {
                this.mcampos.cpersona = p.cpersona;
                this.mcampos.npersona = p.npersona;
                this.consultar();
            }
        });

        this.consultarCatalogos();
    }

    selectRegistro(registro: any) {
        // No existe para el padre
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        this.crearDtoConsulta();
        this.validaFiltros = false;
        super.consultar();
    }

    consultarAnterior() {
    }

    consultarSiguiente() {
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();

        const conPersonaCmentario = this.personaComentarioComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaComentarioComponent.alias, conPersonaCmentario);


    }

    private fijarFiltrosConsulta() {

        this.personaComentarioComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;

        this.personaComentarioComponent.fijarFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.personaComentarioComponent.postQuery(resp);
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.limpiarMensajes();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.c_pk_cpersona = this.mcampos.cpersona;

        super.addMantenimientoPorAlias(this.personaComentarioComponent.alias, this.personaComentarioComponent.getMantenimiento(10));

        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    validarEmail(email) {
        if (email != null) {
            if (email !== "") {
                const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                if (!re.test(String(email).toLowerCase())) {
                    this.mostrarMensajeError("EL EMAIL NO TIENE FORMATO CORRECTO");
                    return false;
                };
            }
        }
        return (true);
    };


    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaComentarioComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        if (!this.estaVacio(this.rqMantenimiento.cmodulo) && (this.rqMantenimiento.cmodulo == 3 && this.rqMantenimiento.ctransaccion == 13)) {
            // si fue mantenimiento por metodo registrarVerificacionListasNegras no hacer postcommit
            this.mostrarMensajeInfo('PARA PODER GUARDAR LA PERSONA PRIMERO SE DEBE APROBAR LA SOLICITUD QUE ACABA DE ENVIAR');
        } else {
            this.personaComentarioComponent.postCommit(resp, this.getDtoMantenimiento(this.personaComentarioComponent.alias));
        }

        this.listasnegras = [];
        if (!this.estaVacio(resp.LISTASNEGRAS)) {
            this.listasnegras = resp.LISTASNEGRAS;
            this.validalistasnegras.validarlistas(resp);
        }

        // Cauando se envia a guardar solicitud listas negras se cambia el modulo transaccion por la 3-13, poer eso siempre que se graba la persona se coloca
        // nuevamente el modulo transaccion inicial
        this.rqMantenimiento.cmodulo = this.mod;
        this.rqMantenimiento.ctransaccion = this.tran;
    }

    registrarVerificacionListasNegras(event: any): void {
        this.lmantenimiento = [];

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 3;
        this.rqMantenimiento.ctransaccion = 13;
        this.rqMantenimiento.identi = this.mcampos.cpersona;

        this.validalistasnegras.cargarMantenimiento(event, this.rqMantenimiento);
        super.grabar();
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        //this.lovPersonas.mfiltros.tipodepersona = 'N';
        if (this.tran === 6) {
            this.lovPersonas.mfiltrosesp.csocio = 'is not null';
        }
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.consultar();
        }
    }

    actualizarPatrimonio(event: any) {
        this.totalActualiza = event;
    }
    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const conCodCom = super.crearConsulta('TperCodigosComentario', 'Y', 't.comentario', {}, {});
        conCodCom.cantidad = 200;
        this.addConsultaCatalogos('CODCOMENTARIO', conCodCom, this.personaComentarioComponent.lcodigoscomentario, super.llenaListaCatalogo, 'pk', this.componentehijo, true, 'comentario');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        // this.componentedocs.valoridrelacionado = this.registro.pk.cpersona;
        if (!this.estaVacio(this.componentedocs)) {
            this.componentedocs.consultarDocumentos();
        }
    }
}
