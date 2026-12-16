import { Component, OnInit, AfterViewInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';

@Component({
  selector: 'app-lov-tarketa-transaccion',
  templateUrl: 'lov.tarjetaTransaccion.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovTarjetaTransaccionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();
  displayLov = false;

  pk_fingreso: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtcrTransferencia', 'LOVTARJETATRANSFERENCIA', false, false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  ngAfterViewInit() {
  }

  consultar() {
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'LOVTARJETATRANSFERENCIA';
    if (!this.estaVacio(this.pk_fingreso)) {
      this.mfiltros.pk_fingreso = this.formatoFechaToInteger(this.pk_fingreso);
    } else {
      this.mfiltros.pk_fingreso = null;
    }
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fingreso desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsulta(consulta);
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    this.eventoCliente.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

  validarNumero(evt: any) {

    var code = (evt.which) ? evt.which : evt.keyCode;

    if (code == 8) { // retroceso.
      return true;
    } else if (code >= 48 && code <= 57) { // numeros del 0 al 9.
      return true;
    } else { // otros caracteres.
      return false;
    }
  }

}
