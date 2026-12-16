import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { environment } from 'src/environments/environment';


@Component({
    selector: 'app-deposito',
    templateUrl: 'capitalizacion.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent]
})
export class CapitalizacionComponent extends BaseComponent implements OnInit {

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'AbstractDto', 'ABSTRACT', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    actualizar() {
        super.actualizar();
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }


    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.npersona = resp.OPERACION.n_persona;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;

        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
        this.consultaValorCapitalizacion();
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.coperacionvista = reg.registro.coperacion;
        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.consultaValorCapitalizacion();
    }

    public consultaValorCapitalizacion() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'INTERES-CAPITALIZAR';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.rqMantenimiento.monto = resp.interesCapitalizar;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }




}
