import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-det-gestion',
  templateUrl: '_detallesGestion.html',
  standalone: true,
  imports: [SharedModule],
})
export class DetallesGestionComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros') formFiltros: NgForm;

  public esllamada = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcobGestionAccion', 'TCOBGESTIONACCION', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  crearNuevo() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.registro.pk.cgestion === undefined) {
      super.mostrarMensajeError('NÚMERO DE GESTIÓN REQUERIDO');
      return;
    }
    this.mfiltros = {
      't.pk.cgestion = ': `'${this.registro.pk.cgestion}'`,
      't.pk.coperacion = ': `'${this.registro.pk.coperacion}'`,
    };
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', null, this.mfiltros);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'resultado', 'i.pk.ccatalogo = t.resultadoccatalogo and i.pk.cdetalle = t.resultadocdetalle');
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'contacto', 'i.pk.ccatalogo = t.tipocontactoccatalogo and i.pk.cdetalle = t.tipocontactocdetalle');
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'modopago', 'i.pk.ccatalogo = t.modopagoccatalogo and i.pk.cdetalle = t.modopagocdetalle');
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'motivoatraso', 'i.pk.ccatalogo = t.motivoatrasoccatalogo and i.pk.cdetalle = t.motivoatrasocdetalle');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nabogado', 'i.pk.cpersona = t.cpersonaabogado');
    consulta.addSubquery('TperTipoVinculacion', 'nombre', 'nvinculacion', 'i.pk = t.ctipovinculacion');
    this.addConsulta(consulta);
    super.consultar();
  }


  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.limpiar();
    if (resp.cod !== 'OK') {
      this.mostrarDialogoGenerico = false;
      this.mostrarMensajeError(resp.msgusu);
    }
    if (this.registro.tipogestioncdetalle === '1') {
      this.esllamada = true;
    } else if (this.registro.tipogestioncdetalle === '14' || this.registro.tipogestioncdetalle === '17' || this.registro.tipogestioncdetalle === '18' || this.registro.tipogestioncdetalle === '19'
      || this.registro.tipogestioncdetalle === '4' || this.registro.tipogestioncdetalle === '6' || this.registro.tipogestioncdetalle === '4' || this.registro.tipogestioncdetalle === '8') {
      this.esllamada = false;
    } else {
      console.log('No se ha definido el tipo de gestión para mostrar la información ', this.registro.tipogestioncdetalle);
      console.log('Se asume que no es llamada y se muestra la información de la gestión por que no cumple con los tipos definidos para llamada: ', 14, 17, 18, 19, 4, 6, 4, 8);
      this.mostrarDialogoGenerico = false;
    }
    const TCOBGESTIONACCION = resp.TCOBGESTIONACCION[0];
    if (!this.estaVacio(TCOBGESTIONACCION)) {
      this.mcampos.tipocontacto = TCOBGESTIONACCION.mdatos.contacto;
      this.mcampos.numerotelefonico = TCOBGESTIONACCION.numerotelefonico;
      this.mcampos.contacto = TCOBGESTIONACCION.contacto;
      this.mcampos.tipovinculacion = TCOBGESTIONACCION.mdatos.nvinculacion;
      this.mcampos.resultado = TCOBGESTIONACCION.mdatos.resultado;
      this.mcampos.fechapago = TCOBGESTIONACCION.fpromesapago;
      this.mcampos.montopago = TCOBGESTIONACCION.montopago;
      this.mcampos.comentario = TCOBGESTIONACCION.comentario;
      this.mcampos.modopago = TCOBGESTIONACCION.mdatos.modopago;
      this.mcampos.nabogado = TCOBGESTIONACCION.mdatos.nabogado;
      this.mcampos.motivoatraso = TCOBGESTIONACCION.mdatos.motivoatraso;
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }


  limpiar(): void {
    this.mcampos.tipocontacto = "";
    this.mcampos.numerotelefonico = "";
    this.mcampos.contacto = "";
    this.mcampos.tipovinculacion = "";
    this.mcampos.resultado = "";
    this.mcampos.fechapago = "";
    this.mcampos.montopago = "";
    this.mcampos.comentario = "";
    this.mcampos.modopago = "";
    this.mcampos.nabogado = "";
  }

}
