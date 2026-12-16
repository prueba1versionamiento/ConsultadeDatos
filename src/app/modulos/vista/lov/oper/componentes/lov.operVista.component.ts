import { LovServiciosEmpresaComponent } from './../../servicios/componentes/lov.servicio.component';
import { LovEmpresaComponent } from './../../operempresa/componentes/lov.empresa.component';
import { Component, Input, OnInit, Output, EventEmitter, ViewChild, DoCheck } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { environment } from 'src/environments/environment';
import { LovServiciosEmpresaModule } from '../../servicios/servicio.module';
import { SharedModule } from '@cima/util/shared/shared.module';



@Component({
    selector: 'app-lov-oper-vista',
    templateUrl: 'lovOperVista.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovEmpresaComponent, LovServiciosEmpresaModule],
})
export class LovOperVistaComponent extends BaseComponent implements OnInit, DoCheck {

    @Input()
    componentePadre: BaseComponent;

    @Input() mostrarD: boolean = null;

    @ViewChild('lovper', { static: false })
    public lovPersonas: LovPersonasComponent;

    @ViewChild('lovemp', { static: false })
    public lovEmpresa: LovEmpresaComponent;

    @ViewChild('lovser', { static: false })
    public lovServicio: LovServiciosEmpresaComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoOperVista = new EventEmitter();
    displayLov = false;
    /**Habilita o deshabilita la busqueda por numero de cuenta */
    @Input()
    public buscarporcuenta = true;

    @Input()
    public digdocumentos = false;

    public buscarporlov = true;

    public mostrarDialogoPerona = true;

    /**true, muestra datos de operacion y persona, false la pagina que utiliza el lov presenta los campos. */
    public mostrardatos = true;

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, 'TvisOperacion', 'LOVOPERVISTA', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
    }

    ngDoCheck(): void {
        if (this.mostrarD != null) { // esto se puso porque si se llama dos veces este componente en uno mismo el mostrar datos sigue solo en true.
            this.mostrardatos = this.mostrarD;
        }
    }

    consultar() {
        super.limpiarMensajes();
        this.rqConsulta.grabarlog = '0';
        this.rqConsulta.CODIGOCONSULTA = 'LOVOPERVISTA';
        this.rqConsulta.filtros = this.mfiltros;

        // verifica productos certificados y ahorro programado
        if (this.componentePadre) {
            // transaccion cierre transferencia de certificado aportacion
            if (this.componentePadre.mod == 5 && this.componentePadre.tran == 130) {
                this.rqConsulta.permitecertificadosaportacion = '1';
                this.mfiltros.cmodulo = 5;
                this.mfiltros.cproducto = 3;
                this.mfiltros.ctipoproducto = 1;
            }

            if (this.componentePadre.tran === 609 || this.componentePadre.tran === 601 || this.componentePadre.tran === 645) {
                this.rqConsulta.permitecuentasacumulacion = '1';
                this.rqConsulta.permitecertificadosaportacion = '1';
            }

            if (this.componentePadre.mod === 7 && (this.componentePadre.tran === 7 || this.componentePadre.tran === 6 || this.componentePadre.tran === 13 || this.componentePadre.tran === 69)) {
                this.rqConsulta.permitecuentasacumulacion = '1';
                this.rqConsulta.permitecertificadosaportacion = '1';
            }

            if (this.componentePadre.mod === 5 && (this.componentePadre.tran === 71 || this.componentePadre.tran === 69 || this.componentePadre.tran === 22 || this.componentePadre.tran === 72)) {
                this.rqConsulta.permitecuentasacumulacion = '1';
                this.rqConsulta.permitecertificadosaportacion = '1';
            }

            if (this.componentePadre.mod == 5 && this.componentePadre.tran == 1213) {
                this.mfiltros.cmodulo = 5;
                this.mfiltros.cproducto = this.componentePadre.mcampos.esVista ? 1 : 2;
                this.mfiltros.ctipoproducto = this.componentePadre.mcampos.esVista ? null : 2;
            }

        }

        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.setCantidad(15);
        if (this.estaVacio(this.mfiltros.pk)) {
            this.mfiltros.pk = null;
        }
        consulta.addFiltroCondicion('pk', this.mfiltros.pk, '=');
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    seleccionaRegistro(evento: any) {
        const registro = evento.data;
        registro.mcampos = this.mcampos;
        this.mcampos.cmoneda = registro.cmoneda;
        registro.mcampos.cpersona = this.mcampos.cpersona;
        this.mcampos.coperacionvista = registro.coperacion;
        this.mcampos.fapertura = registro.faper;
        this.mcampos.manejalibreta = registro.manejalibreta;
        this.mcampos.manejahuella = registro.manejahuella;
        this.mcampos.firmadigital = registro.firmadigital;


        this.eventoOperVista.emit({ registro });
        // para oculatar el dialogo.
        this.displayLov = false;
        // mensajes de alerta.
        if (!this.estaVacio(evento.data.alertacliente)) {
            this.alertService.mostrarAlerta(this.construirComentarios(evento.data.alertacliente), true);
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

    showDialogPersona() {
        this.lovPersonas.displayLov = true;
    }

    showDialogEmpresa() {
        this.lovEmpresa.displayLov = true;
    }

    showDialog() {
        if (this.estaVacio(this.mfiltros.cpersona) && this.estaVacio(this.mfiltrosigual.cpersona) && this.estaVacio(this.mfiltrosesp['t.cpersona in '])) {
            super.mostrarMensajeError('PROPIETARIO DE LA OPERACIÓN REQUERIDO');
            return;
        }
        // Encerar los filtros de consultas anteriores.
        // this.lregistros = [];
        this.displayLov = true;
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.tipoidentificacion = reg.registro.tipoidentificacion;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mcampos.tipopersona = reg.registro.tp;

            this.mfiltros.cpersona = this.mcampos.cpersona;
            this.consultar();
            this.showDialog();
        }
    }

    /**Retorno de lov de empresas. */
    fijarLovEmpresaSelect(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cservicio = null;
            this.mcampos.nnempresa = null;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.mdatos.nempresa;
            this.mcampos.tipoidentificacion = reg.registro.mdatos.tipoempidentificacion;
            this.mcampos.identificacion = reg.registro.mdatos.teidentificacion;
            this.mcampos.tipopersona = reg.registro.mdatos.tempresa;
            this.mfiltros.cpersona = this.mcampos.cpersona;
            this.mcampos.ccempresa = reg.registro.pk;
            this.consultar();
            this.showDialog();
        }
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        super.limpiarMensajes();
        this.componentePadre.mostrarLovOperacionVista();
        //Lov empresa
        if (this.componentePadre.tran === 25) {
            this.showDialogEmpresa();
            return;
        }
        //Lov Persona
        if (this.mostrarDialogoPerona) {
            this.showDialogPersona();
        } else {
            this.displayLov = true;
        }
    }

    public consultarDatosOperacion() {
        super.limpiarMensajes();
        this.mcampos.npersona = null;
        this.mcampos.cpersona = null;
        this.mcampos.cmoneda = null;

        const rqConsulta: any = new Object();
        rqConsulta.grabarlog = '0';
        rqConsulta.CODIGOCONSULTA = 'OPERACIONVISTACAJA';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        // verifica productos certificados y ahorro programado
        if (this.componentePadre.tran === 3 || this.componentePadre.tran === 4) {
            rqConsulta.permitecuentasacumulacion = '1';
            rqConsulta.permitecertificadosaportacion = '1';
        }
        if (this.componentePadre.tran === 26) {
            rqConsulta.permitecertificados = '1';
        }

        if (this.componentePadre.tran === 645) {
            rqConsulta.permitecertificados = '1';
        }

        if (this.componentePadre.tran === 78) {
            rqConsulta.filtraaprobados = '1';
        }

        if (this.componentePadre) {
            // transaccion cierre transferencia de certificado aportacion
            if (this.componentePadre.mod == 5 && this.componentePadre.tran == 130) {
                rqConsulta.permitecertificadosaportacion = '1';
            }
        }

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    resp.OPERACION.coperacionvista = this.mcampos.coperacionvista;
                    this.mcampos.npersona = resp.OPERACION.n_persona;
                    this.mcampos.cpersona = resp.OPERACION.cpersona;
                    this.mcampos.cmoneda = resp.OPERACION.cmoneda;
                    this.mcampos.tipoidentificacion = resp.OPERACION.tipoidentificacion;
                    this.mcampos.identificacion = resp.OPERACION.identificacion;
                    this.mcampos.manejalibreta = resp.OPERACION.manejalibreta;
                    this.mcampos.manejahuella = resp.OPERACION.manejahuella;
                    this.mcampos.firmadigital = resp.OPERACION.firmadigital;
                    // this.tbldeposito['el'].nativeElement.getElementsByTagName('input')[0].focus();
                    this.componentePadre.manejarDatosLovOperacionVista(resp);
                    if (!this.estaVacio(resp.OPERACION.alertacliente)) {
                        this.alertService.mostrarAlerta(this.construirComentarios(resp.OPERACION.alertacliente), true);
                    }

                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }


    /**Muestra lov de servicios empresas */
    mostrarLovServiciosEmpresas(): void {
        this.lovServicio.mfiltros.cempresa = this.mcampos.ccempresa;
        this.lovServicio.showDialog();
    }

    fijarLovServiciosEmpresasSelect(reg: any): void {
        if (reg.registro !== undefined) {
            super.limpiarMensajes();
            this.mcampos.cservicio = reg.registro.pk;
            this.mcampos.nnempresa = reg.registro.nombre;
        }
    }

    /** Consulta directa desde el form del componente padre*/
    consultarOperacionDirecto() {
        super.limpiarMensajes();
        this.rqConsulta.grabarlog = '0';
        this.rqConsulta.CODIGOCONSULTA = 'LOVOPERVISTA';
        this.rqConsulta.filtros = this.mfiltros;

        this.crearDtoConsulta();
        this.rqConsulta['LOVOPERVISTA'] = this.getConsulta();

        this.appService.dtoServicios.ejecutarConsultaRest(this.rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }

                    this.componentePadre.manejarDatosLovOperacionVista(resp);
                    if (!this.estaVacio(resp.OPERACION.alertacliente)) {
                        this.alertService.mostrarAlerta(this.construirComentarios(resp.OPERACION.alertacliente), true);
                    }

                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    habilitaBusquedaPorcuenta(checked: boolean): void {
        this.buscarporcuenta = checked;
    }
}
