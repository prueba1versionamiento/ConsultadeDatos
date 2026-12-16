import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-operacion-saldos',
    templateUrl: 'lov.operSaldoInventario.html',
    standalone: true,
    imports: [SharedModule]
})
export class LovOperacionSaldoInventarioComponent extends BaseComponent implements OnInit {

    @Input()
    componentePadre: BaseComponent;

    @Output() eventoOperSaldoInventario = new EventEmitter();
    displayLov = false;

    /**true, muestra datos de operacion y persona, false la pagina que utiliza el lov presenta los campos. */
    public mostrardatos = true;

    /**false, no valida la consulta por bodega, true valida que se consulte por bodega */
    public validarConsultaPorBodega = false;

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, 'TinvOperacionSaldo', 'LOVOPERACIONSALDOINVENTARIO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.initLov();
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
    }

    ngAfterViewInit(): void {
    }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'LOVOPERACIONSALDOINVENTARIO';
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }


    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    private fijarFiltrosConsulta() {
    }

    seleccionaRegistro(evento: any) {
        this.eventoOperSaldoInventario.emit({ registro: evento.data });
        this.mcampos.coperacioninventario = evento.data.coperacion;
        this.mcampos.cmoneda = evento.data.cmoneda;
        this.mcampos.nombre = evento.data.nombre;

        // para ocultar el dialogo.
        this.displayLov = false;
    }

    /**Muestra lov de operaciones de obligaciones financieras. */
    showDialog() {
        if (this.validarConsultaPorBodega) {
            if (this.estaVacio(this.mfiltrosigual.pk_cbodega)) {
                return this.mostrarMensajeError("PRIMERO SELECCIONAR LA BODEGA");
            }
        }
        this.displayLov = true;
    }

}
