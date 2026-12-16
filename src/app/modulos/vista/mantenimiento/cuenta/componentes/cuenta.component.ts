import { AfterViewInit, Component, OnInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-cuenta',
  templateUrl: 'cuenta.html',
  standalone: true,
  imports: [SharedModule]
})
export class CuentaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


  mostrarGrabar = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisOperacion', 'OPERACION', true, false);
    this.componentehijo = this;
    this.lregistros = []
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.mfiltros.ffin = this.fechaactual;
    this.formeditable = true;
  }
  ngAfterViewInit() {
    this.formeditable = true;
    this.verificaValidacionForm = true;
  }

  crearNuevo() {
    super.crearNuevo();
    ///todos los datos del registro
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  consultarCatalogos() {

  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO CUENTA');
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod === 'OK') {

      if (typeof (resp.OPERACION) != "undefined") {
        //this.lregistros.push(resp.OPERACION[0]);
        this.registro = resp.OPERACION[0];
        if (this.registro.retieneestadocuenta === null) {
          this.registro.retieneestadocuenta = true;
        }
      }

    }
  }
  // Inicia MANTENIMIENTO *********************
  public grabar(): void {


  }

  public crearDtoMantenimiento() {

  }

  public postCommit(resp: any) {

  }



}
