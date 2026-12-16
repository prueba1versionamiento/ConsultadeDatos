import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { CatalogoDetalleComponent } from '../../../generales/catalogos/componentes/_catalogoDetalle.component';

import { PersonaJuridicaComponent } from './_personaJuridica.component';
import { PersonaDetalleComponent } from './_personaDetalle.component';
import { InformacionGeneralComponent } from './_informacionGeneral.component';
import { PersonaDireccionComponent } from '../../creacionnaturales/submodulos/direccion/componentes/_personaDireccion.component';
import { PersonaSucursalComponent } from './_personaSucursal.component';
import { InformacionFinancieraComponent } from './_informacionFinanciera.component';
import { PersonaRefComercialComponent } from '../../creacionnaturales/submodulos/refcomercial/componentes/_personaRefComercial.component';
import { PersonaAdministradorComponent } from './_personaAdministrador.component';
import { PersonaComentarioComponent } from '../../creacionnaturales/submodulos/comentario/componentes/_personaComentario.component';
import { PersonaAccionistaComponent } from './_personaAccionista.component';
import { ConfirmationService } from 'primeng/api';
import { PersonaEstadoFinancieroComponent } from '../submodulo/estadoFinanciero/componentes/_personaEstadoFinanciero.component';
import { JuridicaEstadoResultadoComponent } from '../submodulo/estadoFinanciero/estado_resultado/_juridicaEstadoResultado.component';
import { TotalFinancieraI } from '../interfaces/estado-financiero.interface';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { set } from 'ol/transform';


@Component({
    selector: 'app-creacion-juridicas',
    templateUrl: 'creacionJuridicas.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, PersonaRefComercialComponent, PersonaDireccionComponent, PersonaComentarioComponent, JasperModule,
        FileUploadModule, PersonaEstadoFinancieroComponent, JuridicaEstadoResultadoComponent, PersonaJuridicaComponent, PersonaDetalleComponent, InformacionGeneralComponent,
        PersonaSucursalComponent, InformacionFinancieraComponent, PersonaAdministradorComponent, PersonaAccionistaComponent],
})
export class CreacionJuridicasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    totalActivoPasivoPatrimonioBD: TotalFinancieraI = {
        anio: 0,
        total_activo: 0,
        total_pasivo: 0,
        total_patrimonio: 0
    };

    codigoEstadoResultado: number = 308;
    codigoIndicadores: number = 309;

    @ViewChild(PersonaJuridicaComponent, { static: true })
    personaJuridicaComponent: PersonaJuridicaComponent;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalleComponent: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: true })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(PersonaDireccionComponent, { static: true })
    personaDireccionComponent: PersonaDireccionComponent;

    @ViewChild(PersonaSucursalComponent, { static: true })
    personaSucursalComponent: PersonaSucursalComponent;

    // @ViewChild(PersonaFirmanteComponent, { static: true })
    // personaFirmanteComponent: PersonaFirmanteComponent;

    @ViewChild(InformacionFinancieraComponent, { static: true })
    informacionFinancieraComponent: InformacionFinancieraComponent;

    @ViewChild(PersonaRefComercialComponent, { static: true })
    personaRefComercialComponent: PersonaRefComercialComponent;

    @ViewChild(PersonaAdministradorComponent, { static: true })
    administradores: PersonaAdministradorComponent;

    @ViewChild(PersonaAccionistaComponent, { static: true })
    accionistas: PersonaAccionistaComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(PersonaComentarioComponent, { static: true })
    personaComentarioComponent: PersonaComentarioComponent;

    @ViewChild(PersonaEstadoFinancieroComponent, { static: false })
    personaEstadoFinancieroComp: PersonaEstadoFinancieroComponent;

    @ViewChild(JuridicaEstadoResultadoComponent, { static: false })
    personaEstadoResultadoComp: JuridicaEstadoResultadoComponent;

    @ViewChild(ValidacionListasNegrasComponent, { static: true })
    private validalistasnegras: ValidacionListasNegrasComponent;

    private catalogoDetalle: CatalogoDetalleComponent;

    public cambiossensibles = false;

    public listasnegras: any = [];

    public lcatalogo: any = [];
    public ban: boolean = true;
    public banmensaje: boolean = false;

    actualizarInfoFinanciera: boolean = false;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService, public alertService: AlertService) {
        super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
        if (this.tran === 11) {
            this.cambiossensibles = true;
        }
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
        // this.crearDtoCatalogoBalance();
        super.consultar();
    }

    consultarBalanceEstado() {
        // this.fijarFiltrosConsulta();
        // this.crearDtoCatalogoBalance();
        // super.consultar();
    }

    consultarAnterior() {
    }

    consultarSiguiente() {
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.
        const conPersonaJuridica = this.personaJuridicaComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaJuridicaComponent.alias, conPersonaJuridica);

        const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);

        const conPersonaDireccion = this.personaDireccionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDireccionComponent.alias, conPersonaDireccion);

        const conPersonaRefComercial = this.personaRefComercialComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaRefComercialComponent.alias, conPersonaRefComercial);

        const conPersonaSucursal = this.personaSucursalComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaSucursalComponent.alias, conPersonaSucursal);

        // const conPersonaFirmante = this.personaFirmanteComponent.crearDtoConsulta();
        // this.addConsultaPorAlias(this.personaFirmanteComponent.alias, conPersonaFirmante);

        this.personaEstadoFinancieroComp.fijarFiltrosConsulta();
        const conPersonaEstadoFinanciero = this.personaEstadoFinancieroComp.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaEstadoFinancieroComp.alias, conPersonaEstadoFinanciero);

        this.personaEstadoResultadoComp.fijarFiltrosConsulta();
        const conPersonaEstadoResultado = this.personaEstadoResultadoComp.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaEstadoResultadoComp.alias, conPersonaEstadoResultado);

        const conInfFinanciera = this.informacionFinancieraComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.informacionFinancieraComponent.alias, conInfFinanciera);

        const consAdmin = this.administradores.crearDtoConsulta();
        this.addConsultaPorAlias(this.administradores.alias, consAdmin);

        const consAcionistas = this.accionistas.crearDtoConsulta();
        this.addConsultaPorAlias(this.accionistas.alias, consAcionistas);

        const consCom = this.personaComentarioComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaComentarioComponent.alias, consCom);

    }

    private fijarFiltrosConsulta() {
        this.personaJuridicaComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDireccionComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaRefComercialComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaSucursalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;

        this.personaEstadoFinancieroComp.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaEstadoResultadoComp.mfiltros.pk_cpersona = this.mcampos.cpersona;

        // this.personaFirmanteComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.informacionFinancieraComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.administradores.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.accionistas.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaComentarioComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;

        this.personaJuridicaComponent.fijarFiltrosConsulta();
        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.personaDireccionComponent.fijarFiltrosConsulta();
        this.personaRefComercialComponent.fijarFiltrosConsulta();
        this.personaSucursalComponent.fijarFiltrosConsulta();
        // this.personaFirmanteComponent.fijarFiltrosConsulta();

        // this.personaEstadoFinancieroComp.fijarFiltrosConsulta();

        this.administradores.fijarFiltrosConsulta();
        this.accionistas.fijarFiltrosConsulta();
        this.personaComentarioComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaJuridicaComponent.validaFiltrosRequeridos() && this.personaDetalleComponent.validaFiltrosRequeridos()
            && this.personaDireccionComponent.validaFiltrosRequeridos() && this.personaRefComercialComponent.validaFiltrosRequeridos()
            && this.personaSucursalComponent.validaFiltrosRequeridos()
            // && this.personaFirmanteComponent.validaFiltrosRequeridos()

            && this.personaEstadoFinancieroComp.validaFiltrosRequeridos()

            && this.personaEstadoResultadoComp.validaFiltrosRequeridos()

            && this.informacionFinancieraComponent.validaFiltrosRequeridos() && this.administradores.validaFiltrosRequeridos() && this.accionistas.validaFiltrosRequeridos()
            && this.personaComentarioComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.personaJuridicaComponent.postQuery(resp);
        this.personaDetalleComponent.postQuery(resp);
        this.personaDireccionComponent.postQuery(resp);
        this.personaRefComercialComponent.postQuery(resp);
        this.personaSucursalComponent.postQuery(resp);
        // this.personaFirmanteComponent.postQuery(resp);

        this.personaEstadoFinancieroComp.postQuery(resp);
        this.personaEstadoResultadoComp.postQuery(resp);

        this.informacionFinancieraComponent.postQuery(resp);
        this.administradores.postQuery(resp);
        this.accionistas.postQuery(resp);
        this.personaComentarioComponent.postQuery(resp);
        if (resp.cod === 'OK' && this.informacionGeneralComponent.mostrareditar === false) {
            this.informacionGeneralComponent.mostrareditar = true;
        }
    }

    // Fin CONSULTA *********************
    validaGrabar() {
        return this.personaJuridicaComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar() &&
            this.personaDireccionComponent.validaGrabar() &&
            // this.personaFirmanteComponent.validaGrabar() &&
            this.personaRefComercialComponent.validaGrabar() && this.personaSucursalComponent.validaGrabar()
            && this.informacionFinancieraComponent.validaGrabar()
            && this.administradores.validaGrabar()
            && this.accionistas.validaGrabar()
            && this.personaEstadoResultadoComp.validaGrabar()
            && this.personaComentarioComponent.validaGrabar();
    }
    // Inicia MANTENIMIENTO *********************

    grabaCreacion(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        if (!this.personaDireccionComponent.validarDireccionPrincipal()) {
            return;
        }

        if (!this.personaEstadoFinancieroComp.validarBalance()) {
            return;
        }

        if (!this.personaEstadoResultadoComp.validarEstadoResultado()) {
            return;
        }

        this.personaEstadoFinancieroComp.borrarRegistrosPivote();
        this.personaEstadoResultadoComp.borrarRegistrosPivote();
        this.personaDetalleComponent.registro.tipoidentificaccatalogo = 7;
        this.personaDetalleComponent.registro.segmentopersonaccatalogo = 16;
        super.addMantenimientoPorAlias(this.personaJuridicaComponent.alias, this.personaJuridicaComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.personaDireccionComponent.alias, this.personaDireccionComponent.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.personaRefComercialComponent.alias, this.personaRefComercialComponent.getMantenimiento(4));
        super.addMantenimientoPorAlias(this.personaSucursalComponent.alias, this.personaSucursalComponent.getMantenimiento(5));
        // super.addMantenimientoPorAlias(this.personaFirmanteComponent.alias, this.personaFirmanteComponent.getMantenimiento(6));
        super.addMantenimientoPorAlias(
            this.informacionFinancieraComponent.alias,
            this.informacionFinancieraComponent.getMantenimiento(7)
        );
        super.addMantenimientoPorAlias(
            this.administradores.alias,
            this.administradores.getMantenimiento(8)
        );

        super.addMantenimientoPorAlias(
            this.accionistas.alias,
            this.accionistas.getMantenimiento(9)
        );
        super.addMantenimientoPorAlias(
            this.personaComentarioComponent.alias,
            this.personaComentarioComponent.getMantenimiento(10)
        );

        super.addMantenimientoPorAlias(
            this.personaEstadoFinancieroComp.alias,
            this.personaEstadoFinancieroComp.getMantenimiento(11)
        );
        super.addMantenimientoPorAlias(
            this.personaEstadoResultadoComp.alias,
            this.personaEstadoResultadoComp.getMantenimiento(12)
        );
        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes

        if (this.validarPaisConstitucion()) {
            this.rqMantenimiento.numerosegurosocial = this.estaVacio(this.personaDetalleComponent.registro.codigotin) ? null : this.personaDetalleComponent.registro.codigotin;
        }

        super.grabar();

    }
    grabaMantenimiento(): void {
        //if (this.ban) {
        this.lmantenimiento = []; // Encerar Mantenimiento
        if (!this.personaDireccionComponent.validarDireccionPrincipal()) {
            return;
        }

        if (!this.personaEstadoFinancieroComp.validarBalance()) {
            return;
        }

        if (!this.personaEstadoResultadoComp.validarEstadoResultado()) {
            return;
        }

        this.personaEstadoFinancieroComp.borrarRegistrosPivote();
        this.personaEstadoResultadoComp.borrarRegistrosPivote();
        this.personaDetalleComponent.registro.tipoidentificaccatalogo = 7;
        this.personaDetalleComponent.registro.segmentopersonaccatalogo = 16;
        super.addMantenimientoPorAlias(this.personaJuridicaComponent.alias, this.personaJuridicaComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.personaDireccionComponent.alias, this.personaDireccionComponent.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.personaRefComercialComponent.alias, this.personaRefComercialComponent.getMantenimiento(4));
        super.addMantenimientoPorAlias(this.personaSucursalComponent.alias, this.personaSucursalComponent.getMantenimiento(5));
        // super.addMantenimientoPorAlias(this.personaFirmanteComponent.alias, this.personaFirmanteComponent.getMantenimiento(6));
        super.addMantenimientoPorAlias(
            this.informacionFinancieraComponent.alias,
            this.informacionFinancieraComponent.getMantenimiento(7)
        );

        super.addMantenimientoPorAlias(
            this.accionistas.alias,
            this.accionistas.getMantenimiento(9)
        );
        super.addMantenimientoPorAlias(
            this.personaComentarioComponent.alias,
            this.personaComentarioComponent.getMantenimiento(10)
        );
        super.addMantenimientoPorAlias(
            this.administradores.alias,
            this.administradores.getMantenimiento(8)
        );
        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        //    super.grabar();
        //    this.ban = true;
        //} else {
        //    this.lmantenimiento = []; // Encerar Mantenimiento
        super.addMantenimientoPorAlias(
            this.personaEstadoFinancieroComp.alias,
            this.personaEstadoFinancieroComp.getMantenimiento(11)
        );
        super.addMantenimientoPorAlias(
            this.personaEstadoResultadoComp.alias,
            this.personaEstadoResultadoComp.getMantenimiento(12)
        );

        if (this.validarPaisConstitucion()) {
            this.rqMantenimiento.numerosegurosocial = this.estaVacio(this.personaDetalleComponent.registro.codigotin) ? null : this.personaDetalleComponent.registro.codigotin;
        }

        super.grabar();
        //     this.ban = false;
        //     this.banmensaje = true;
        // }
    }

    grabar(): void {

        this.rqMantenimiento.c_pk_cpersona = this.personaDetalleComponent.registro.pk.cpersona;
        this.rqMantenimiento.anio = this.personaEstadoFinancieroComp.mcampos.aniobalance.getFullYear();
        this.rqMantenimiento.mes = this.personaEstadoFinancieroComp.mcampos.mescdetalle;
        this.rqMantenimiento.mesEstadoResultado = this.personaEstadoResultadoComp.mcampos.mescdetalle;
        this.actualizarInfoFinanciera = true;

        if (this.personaDetalleComponent.registro.email !== undefined && this.personaDetalleComponent.registro.email !== null) {
            this.personaDetalleComponent.registro.email = String(this.personaDetalleComponent.registro.email).replaceAll(" ", "");
        }

        if (this.mod == 3 && this.tran == 2) {
            this.grabaCreacion();
        }
        if (this.mod == 3 && (this.tran == 11 || this.tran == 10)) {
            this.grabaMantenimiento();
        }

    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }



    public postCommit(resp: any) {
        if (!this.estaVacio(this.rqMantenimiento.cmodulo) && (this.rqMantenimiento.cmodulo == 3 && this.rqMantenimiento.ctransaccion == 13)) {
            // si fue mantenimiento por metodo registrarVerificacionListasNegras no hacer postcommit
            this.mostrarMensajeInfo('PARA PODER GUARDAR LA PERSONA PRIMERO SE DEBE APROBAR LA SOLICITUD QUE ACABA DE ENVIAR');
        } else {
            this.personaJuridicaComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaJuridicaComponent.alias));
            this.personaDetalleComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaDetalleComponent.alias));
            this.personaDireccionComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaDireccionComponent.alias));
            this.personaRefComercialComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaRefComercialComponent.alias));
            this.personaSucursalComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaSucursalComponent.alias));
            // this.personaFirmanteComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.personaFirmanteComponent.alias));
            this.informacionFinancieraComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.informacionFinancieraComponent.alias));
            this.administradores.postCommitEntityBean(resp, this.getDtoMantenimiento(this.administradores.alias));
            this.accionistas.postCommitEntityBean(resp, this.getDtoMantenimiento(this.accionistas.alias));
            this.personaComentarioComponent.postCommitEntityBean(resp, this.getDtoMantenimiento(this.administradores.alias));

            this.personaEstadoFinancieroComp.postCommit(resp, this.getDtoMantenimiento(this.personaEstadoFinancieroComp.alias));
            this.personaEstadoResultadoComp.postCommit(resp, this.getDtoMantenimiento(this.personaEstadoResultadoComp.alias));
        }

        this.listasnegras = [];
        if (!this.estaVacio(resp.LISTASNEGRAS)) {
            this.listasnegras = resp.LISTASNEGRAS;
            this.validalistasnegras.validarlistas(resp);
        }

        this.personaEstadoFinancieroComp.totalActivoConHijo();
        // Cauando se envia a guardar solicitud listas negras se cambia el modulo transaccion por la 3-13, poer eso siempre que se graba la persona se coloca
        // nuevamente el modulo transaccion inicial
        this.rqMantenimiento.cmodulo = this.mod;
        this.rqMantenimiento.ctransaccion = this.tran;
        if (!this.estaVacio(resp.alertacliente)) {
            if (!this.estaVacio(resp.SSN)) {
                if (resp.SSN.isValid) {
                    resp.alertacliente.push('EL CÓDIGO TIN ES VÁLIDO');
                } else {
                    resp.alertacliente.push('EL CÓDIGO TIN NO ES VÁLIDO');
                }
            }
            setTimeout(() => {
                this.alertService.mostrarAlerta(
                    this.construirComentarios(resp.alertacliente),
                    true
                );
            }, 500);
        }
    }

    construirComentarios(lcomentarios) {
        let mensaje = '';
        if (this.estaVacio(lcomentarios)) {
            return mensaje;
        }
        for (const msg of lcomentarios) {
            mensaje = mensaje + '<div class="card">' + msg + '</div>';
        }
        return mensaje;
    }

    registrarVerificacionListasNegras(event: any): void {
        this.lmantenimiento = [];

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 3;
        this.rqMantenimiento.ctransaccion = 13;
        this.rqMantenimiento.identi = this.mcampos.cpersona;

        // Enviar solo como datos para poder registrar la solicitud de listas negras, se eliminan al registrar la lista negra paraque no grabe
        this.validalistasnegras.cargarMantenimiento(event, this.rqMantenimiento);
        super.addMantenimientoPorAlias(this.personaJuridicaComponent.alias, this.personaJuridicaComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
        super.grabar();
    }


    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'J';
        if (this.tran === 7) {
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

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        this.catalogoDetalle = new CatalogoDetalleComponent(this.router, this.appService);
        // let mfiltroseg: any = {};
        // if (this.tran === 2) {
        //     mfiltroseg.clegal = 'MAN';
        // }
        var consSegmento: any = null;

        consSegmento = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 16 }, {}, { clegal: 'MAN' });

        consSegmento.cantidad = 50;
        this.addConsultaCatalogos('SEGMENTO', consSegmento, this.personaDetalleComponent.lsegmento, super.llenaListaCatalogo, 'pk.cdetalle');

        const consFunEst = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 17 }, {});
        consFunEst.cantidad = 50;
        this.addConsultaCatalogos('FUNEST', consFunEst, this.personaDetalleComponent.lfuncionestatal, super.llenaListaCatalogo, 'pk.cdetalle');

        const consZona = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 18 }, {});
        consZona.cantidad = 50;
        this.addConsultaCatalogos('ZOMA', consZona, this.personaDetalleComponent.lzona, super.llenaListaCatalogo, 'pk.cdetalle');

        this.catalogoDetalle.mfiltros.pk_ccatalogo = 7;
        this.catalogoDetalle.mfiltrosesp.pk_cdetalle = 'in(\'R\')';
        const conTipIdentificaicon = this.catalogoDetalle.crearDtoConsulta();
        this.addConsultaCatalogos('TIPOIDENT', conTipIdentificaicon, this.personaDetalleComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');

        // this.catalogoDetalle.mfiltros.pk_ccatalogo = 7;
        // this.catalogoDetalle.mfiltrosesp.pk_cdetalle = 'not in(\'R\')';
        // const conTipIdentificaiconFirm = this.catalogoDetalle.crearDtoConsulta();
        // this.addConsultaCatalogos('TIPOIDENTFIRM', conTipIdentificaiconFirm, this.personaFirmanteComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');
        // this.catalogoDetalle.mfiltrosesp.pk_cdetalle = null;

        const conTipIdentiAccionistas = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 7 }, { pk_cdetalle: 'not in(\'R\')' });
        conTipIdentiAccionistas.cantidad = 100;
        this.addConsultaCatalogos('TIPOIDENTACCION', conTipIdentiAccionistas, this.accionistas.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');

        const conTipDireccion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 9 }, {});
        conTipDireccion.cantidad = 100;
        this.addConsultaCatalogos('TIPDIRECCION', conTipDireccion, this.personaDireccionComponent.ltipodireccion, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltroCargo: any = { pk_ccatalogo: 11 };
        const consultaCargos = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroCargo, {});
        consultaCargos.cantidad = 500;
        this.addConsultaCatalogos('CARGO', consultaCargos, this.administradores.lcargos, super.llenaListaCatalogo, 'pk.cdetalle');

        const conCodCom = super.crearConsulta('TperCodigosComentario', 'Y', 't.comentario', {}, {});
        conCodCom.cantidad = 200;
        this.addConsultaCatalogos('CODCOMENTARIO', conCodCom, this.personaComentarioComponent.lcodigoscomentario, super.llenaListaCatalogo, 'pk', this.componentehijo, true, 'comentario');

        const consultaMesCatDetalle: Consulta = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', { pk_ccatalogo: 4 }, {});
        consultaMesCatDetalle.cantidad = 20;
        this.addConsultaCatalogos('MES', consultaMesCatDetalle, this.personaEstadoFinancieroComp.lmes, super.llenaListaCatalogo, 'pk.cdetalle');
        this.addConsultaCatalogos('MES2', consultaMesCatDetalle, this.personaEstadoResultadoComp.lmes, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaIndiciosFacta = super.crearConsulta('TperEstatusIndiciosFatca', 'Y', 't.nombre', { pk_tipodepersona: 'N', activo: true }, null, null);
        consultaIndiciosFacta.cantidad = 20;
        this.addConsultaCatalogos('ESTATUSINDICIOSFATCA', consultaIndiciosFacta, this.personaDetalleComponent.lestatusfacta, super.llenaListaCatalogo, 'pk.cestatustin');

        this.crearDtoCatalogoBalance();
        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        this.personaEstadoFinancieroComp.postQueryCatalogos(resp);
        this.personaEstadoResultadoComp.postQueryCatalogos(resp);
    }

    crearDtoCatalogoBalance() {
        // this.encerarConsulta();
        const mFilEspecialActivos: any = {
            "t.ccatalogopadre =": `'220' or t.ccatalogopadre in (select t.pk from TgenCatalogoNivel t where t.ccatalogopadre = '220')`
        };
        const sentenciaTieneHijo: string = `select case when count(*)>=1 then 1 else 0 end from TgenCatalogoNivel i where i.ccatalogopadre = t.pk`;
        const consultaActivo = super.crearConsulta(`TgenCatalogoNivel`, 'Y', 't.orden', {}, mFilEspecialActivos);
        consultaActivo.addSubqueryPorSentencia(sentenciaTieneHijo, 'tienehijo');
        consultaActivo.cantidad = 50;
        this.addConsultaCatalogos('ACTIVOS', consultaActivo, this.lcatalogo, super.llenaListaCatalogo);

        const mFilEspecialPasivos: any = {
            "t.ccatalogopadre =": `'221' or t.ccatalogopadre in (select t.pk from TgenCatalogoNivel t where t.ccatalogopadre = '221')`
        };

        const consultaPasivo = super.crearConsulta(`TgenCatalogoNivel`, 'Y', 't.orden', {}, mFilEspecialPasivos);
        consultaPasivo.addSubqueryPorSentencia(sentenciaTieneHijo, 'tienehijo');
        consultaPasivo.cantidad = 50;
        this.addConsultaCatalogos('PASIVOS', consultaPasivo, this.lcatalogo, super.llenaListaCatalogo);

        const mfiltrosespEstadoResultado = { "t.ccatalogopadre in": `(${this.codigoEstadoResultado})` };
        const consultaEstadoResultado = super.crearConsulta('TgenCatalogoNivel', 'Y', 't.orden', {}, mfiltrosespEstadoResultado);
        const sentencia: string = `select case when count(*)>=1 then 1 else 0 end from TgenCatalogoDetalle i where i.pk.ccatalogo = t.pk`
        consultaEstadoResultado.addSubqueryPorSentencia(sentencia, 'esdetalle')
        consultaEstadoResultado.cantidad = 50;
        this.addConsultaCatalogos('CATESTRESULTADO', consultaEstadoResultado, this.lcatalogo, super.llenaListaCatalogo);

        const mFilEspecialInd: any = {
            "t.ccatalogopadre like": `${this.codigoIndicadores} or t.ccatalogopadre in (select t.pk from TgenCatalogoNivel t where t.ccatalogopadre like '${this.codigoIndicadores}')`
        };
        const consultaIndicadores = super.crearConsulta('TgenCatalogoNivel', 'Y', 't.orden', {}, mFilEspecialInd);
        consultaIndicadores.cantidad = 50;
        this.addConsultaCatalogos('INDICADORES', consultaIndicadores, this.lcatalogo, super.llenaListaCatalogo);
    }

    tabPanelInformacionFinanciera(e: any) {
        let index: number = e.index;
        if (index == 5 && this.actualizarInfoFinanciera && !this.estaVacio(this.mcampos.cpersona)) {
            this.informacionFinancieraComponent.consultar();
        }
        if (index == 7 && this.actualizarInfoFinanciera && !this.estaVacio(this.mcampos.cpersona)) {
            this.personaEstadoResultadoComp.consultar();
            this.actualizarInfoFinanciera = false;
        }
    }

    validarPaisConstitucion(): boolean {
        if (!this.estaVacio(this.personaJuridicaComponent.registro.cpaisconstitucion) && this.personaJuridicaComponent.registro.cpaisconstitucion === 'US') {
            return true;
        }
        return false;
    }
}
