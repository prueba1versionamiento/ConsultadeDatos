import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SolicitudDatosComponent } from '../solicituddatos/componentes/_solicitudDatos.component';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-beneficiario-final-vista',
  templateUrl: '_beneficiarioFinal.html',
  standalone: true,
  imports: [SharedModule]
})
export class BeneficiarioFinalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input()
  datos: SolicitudDatosComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lopcionesFondos: SelectItem[] = [];

  public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'BENEFICIARIOFINAL', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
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

  ngAfterViewInit() {
    this.llenarListaOpcionesFondos();
  }



  llenarListaOpcionesFondos() {
    this.lopcionesFondos.push({ label: "SI", value: 1 });
    this.lopcionesFondos.push({ label: "NO", value: 0 });
  }


  quitarEspacios(campo: string) {
    if (!this.estaVacio(this.registro[campo])) {
      this.registro[campo] =
        this.registro[campo].trim();
    }
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.cargarDatos();
  }

  public cargarDatos() {
    this.registro.fondospropios = this.datos.registro.fondospropios ? 1 : 0;
    this.registro.nombrebeneficiario = this.datos.registro.beneficiariofinal;
    this.registro.identificacionbeneficiario = this.datos.registro.idbeneficiariofinal;
    this.registro.ctipovinculacion = this.datos.registro.ctipovinculacion;
  }


  public agregarDatos() {
    if (this.estaVacio(this.registro.fondospropios)) {
      return;
    }

    if (this.registro.fondospropios == 1) {
      this.datos.registro.fondospropios = true;
      this.datos.registro.beneficiariofinal = null;
      this.datos.registro.idbeneficiariofinal = null;
      this.datos.registro.ctipovinculacion = null;

    } else if (this.registro.fondospropios == 0) {
      this.datos.registro.fondospropios = false;
      this.datos.registro.beneficiariofinal = this.registro.nombrebeneficiario;
      this.datos.registro.idbeneficiariofinal = this.registro.identificacionbeneficiario;
      this.datos.registro.ctipovinculacion = this.registro.ctipovinculacion;
    }
  }

  validarTranImpresion(): boolean {
    return this.tran === 402 && this.mod === 5;
  }


  public validarFormBeneficiario(): string {
    if (this.estaVacio(this.registro.fondospropios)) {
      return "NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO BENEFICIARIO FINAL";
    }
    return null;
  }


}
