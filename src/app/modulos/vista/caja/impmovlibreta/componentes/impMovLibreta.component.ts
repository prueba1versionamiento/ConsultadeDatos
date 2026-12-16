import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ImprimirComponent } from '../../../../../util/componentes/imprimircaja/componentes/imprimir.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-imp-mov',
    templateUrl: 'impMovLibreta.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, ImprimirComponent]
})
export class ImpMovLibretaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lineaimporg = null;

    public lineaimp = null;

    public lado = null;

    public numespecie = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'REIMPRIMEMOV', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    // Inicia CONSULTA *********************
    consultar() {
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta.7 */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod === 'OK') {
            const objresp = resp['VISTA'];
            if (objresp !== undefined) {
                this.mcampos.npersona = objresp.nombre;
            }
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }

        if (!this.formFiltros.valid) {
            this.mostrarMensajeError('DATOS DEL DEPOSITANTE REQUERIDOS');
            return;
        }

        if (!this.estaVacio(this.lineaimp) && !this.estaVacio(this.lineaimporg) && this.lineaimp !== this.lineaimporg) {
            this.rqMantenimiento.lineaimp = this.lineaimp;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        super.grabar({ multiplecommit: false });
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.imprimir.ejecutar(resp);
    }


    public consultarLineaSlip() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'ULT-LIN-SLIP';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lineaimporg = resp.lineaimp;
                    this.lineaimp = resp.lineaimp;
                    this.lado = resp.lado;
                    this.numespecie = resp.numespecie;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;

        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = resp.OPERACION.coperacionvista;
        this.consultarLineaSlip();
        this.consultarImagenes();
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos = reg.registro.mcampos;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;

        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.consultarLineaSlip();
        this.consultarImagenes();
    }

    consultarImagenes() {
        this.encerarConsultaImagenes();
        this.marchivosngstr = [];
        this.addConsultaImagen('cfotoduenio', this.mcampos.cpersona);

        if (!this.estaVacio(this.metadataImagenes)) {
            this.ejecutarConsultaImagenes();
        }
    }

    public verificaDatos() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            this.mcampos.mismodepositante = false;
            return;
        }
        if (this.mcampos.mismodepositante && this.mcampos.tipoidentificacion !== 'R') {
            this.rqMantenimiento.tipoidentipersonatran = this.mcampos.tipoidentificacion;
            this.rqMantenimiento.identipersonatran = this.mcampos.identificacion;
            this.rqMantenimiento.nombrepersonatran = this.mcampos.npersona;
            this.rqMantenimiento.cpersonatran = this.mcampos.cpersona;
        } else {
            this.rqMantenimiento.tipoidentipersonatran = 'C';
            this.rqMantenimiento.identipersonatran = null;
            this.rqMantenimiento.nombrepersonatran = null;
        }
    }

}
